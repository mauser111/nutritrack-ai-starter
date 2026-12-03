from pydantic import BaseModel, Field
from typing import Optional, Literal

class Biometrics(BaseModel):
    age: int = Field(ge=18, le=100)
    height_cm: float = Field(gt=100, le=250)
    weight_kg: float = Field(gt=25, le=350)
    sex: Literal["male", "female"]
    activity_level: Literal["sedentary", "light", "moderate", "active", "very_active"]
    goal: Literal["lose", "maintain", "gain"] = "maintain"

class MealCreate(BaseModel):
    user_id: str = "demo-user"
    meal_type: str = "meal"
    food_name: str
    serving: str = "1 serving"
    calories: float = Field(ge=0, le=10000)
    protein: float = Field(default=0, ge=0)
    carbs: float = Field(default=0, ge=0)
    fat: float = Field(default=0, ge=0)

class ChatRequest(BaseModel):
    question: str
    user_id: str = "demo-user"
