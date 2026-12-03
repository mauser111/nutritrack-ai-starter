import base64, json, os
from datetime import date
from typing import Optional
from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from openai import OpenAI
from .database import Base, engine, get_db
from .models import Meal
from .schemas import Biometrics, MealCreate, ChatRequest

Base.metadata.create_all(bind=engine)
app = FastAPI(title="NutriTrack AI API", version="1.0.0")
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

ACTIVITY = {"sedentary": 1.2, "light": 1.375, "moderate": 1.55,
            "active": 1.725, "very_active": 1.9}

def openai_client():
    key = os.getenv("OPENAI_API_KEY")
    return OpenAI(api_key=key) if key else None

@app.get("/")
def root():
    return {"name": "NutriTrack AI API", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/calories/calculate")
def calculate_calories(data: Biometrics):
    base = 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age
    bmr = base + (5 if data.sex == "male" else -161)
    tdee = bmr * ACTIVITY[data.activity_level]
    adjustment = {"lose": -300, "maintain": 0, "gain": 300}[data.goal]
    return {
        "bmr": round(bmr),
        "tdee": round(tdee),
        "target_calories": max(1200, round(tdee + adjustment)),
        "note": "Estimates only; not medical advice."
    }

@app.post("/meals")
def create_meal(payload: MealCreate, db: Session = Depends(get_db)):
    meal = Meal(**payload.model_dump())
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal_out(meal)

def meal_out(m):
    return {"id": m.id, "user_id": m.user_id, "meal_type": m.meal_type,
            "food_name": m.food_name, "serving": m.serving, "calories": m.calories,
            "protein": m.protein, "carbs": m.carbs, "fat": m.fat,
            "created_at": m.created_at.isoformat() if m.created_at else None}

@app.get("/meals/today")
def today_meals(user_id: str = "demo-user", db: Session = Depends(get_db)):
    rows = db.query(Meal).filter(Meal.user_id == user_id,
        func.date(Meal.created_at) == date.today().isoformat()).order_by(Meal.created_at.desc()).all()
    return [meal_out(m) for m in rows]

@app.get("/analytics/weekly")
def weekly_analytics(user_id: str = "demo-user", db: Session = Depends(get_db)):
    rows = db.query(func.date(Meal.created_at), func.sum(Meal.calories)).filter(
        Meal.user_id == user_id).group_by(func.date(Meal.created_at)).order_by(func.date(Meal.created_at).desc()).limit(7).all()
    return [{"date": str(day), "calories": round(total or 0)} for day, total in reversed(rows)]

@app.post("/meals/analyze")
async def analyze_food(file: UploadFile = File(...)):
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(400, "Please upload a JPG, PNG or WebP image.")
    raw = await file.read()
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image must be smaller than 8 MB.")
    client = openai_client()
    if not client:
        return {"demo": True, "items": [
            {"food_name": "Sample meal (edit this estimate)", "serving": "1 plate",
             "calories": 450, "protein": 18, "carbs": 55, "fat": 16}],
            "disclaimer": "Demo estimate only. Add OPENAI_API_KEY for image analysis."}
    mime = file.content_type
    encoded = base64.b64encode(raw).decode("utf-8")
    try:
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            response_format={"type": "json_object"},
            messages=[{"role": "system", "content":
                "You estimate visible food and nutrition from meal photos. Return JSON with an items array. Each item must have food_name, serving, calories, protein, carbs, fat, and confidence (low/medium/high). Be conservative. State that portion sizes and hidden ingredients are uncertain. Never claim exact measurement."},
                {"role": "user", "content": [
                    {"type": "text", "text": "Identify visible foods and estimate one-person serving nutrition. Return JSON only."},
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{encoded}"}}
                ]}]
        )
        result = json.loads(response.choices[0].message.content)
        result["demo"] = False
        result["disclaimer"] = "AI estimates can be inaccurate. Review food and serving sizes before saving."
        return result
    except Exception as exc:
        raise HTTPException(502, f"Food analysis failed: {str(exc)}")

@app.post("/chat")
def chat(payload: ChatRequest, db: Session = Depends(get_db)):
    client = openai_client()
    recent = db.query(Meal).filter(Meal.user_id == payload.user_id).order_by(Meal.created_at.desc()).limit(20).all()
    context = [{"food": m.food_name, "calories": m.calories, "protein": m.protein} for m in recent]
    if not client:
        return {"answer": "I'm your NutriTrack demo assistant. Add an OPENAI_API_KEY to enable AI answers. I can help explain calories, macros and balanced meal ideas. " +
            (f"Your recent logged foods include {', '.join(x['food'] for x in context[:4])}." if context else "Log a meal to personalize this context.")}
    try:
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": "You are NutriTrack AI, a supportive general nutrition assistant. Give practical, non-judgmental, concise answers. Do not diagnose, prescribe, encourage extreme restriction, or present calorie estimates as exact. Encourage a registered dietitian or clinician for medical conditions. Recent user food log (unverified): " + json.dumps(context)},
                {"role": "user", "content": payload.question}
            ],
            max_tokens=450
        )
        return {"answer": response.choices[0].message.content}
    except Exception as exc:
        raise HTTPException(502, f"Chat request failed: {str(exc)}")
