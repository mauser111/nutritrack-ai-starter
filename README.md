# NutriTrack AI

A cross-platform nutrition tracking MVP built with Next.js, FastAPI, and Supabase/PostgreSQL.

## Features
- Responsive dashboard for web, iOS browser/PWA, and desktop browsers
- Biometric profile and Mifflin–St Jeor BMR/TDEE calorie goal calculator
- Meal logging and daily macro totals
- Camera/photo upload with optional OpenAI vision analysis
- Nutrition chatbot with optional OpenAI integration
- Local SQLite development database; PostgreSQL/Supabase supported through `DATABASE_URL`
- Supabase SQL schema with Row Level Security starter policies

> Food-photo calories are estimates, not measurements. Ask users to verify foods and portions before saving. This is a wellness tool, not medical advice.

## Requirements
- Node.js 20+
- Python 3.11+
- (Optional) Supabase project and OpenAI API key

## 1. Start the backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

Without an OpenAI key, `/meals/analyze` and `/chat` use clearly-labelled demo responses so the app still runs.

## 2. Start the frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000.

## 3. Configure Supabase (optional for local MVP)
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `frontend/.env.local`.
4. Set `DATABASE_URL` to your Supabase PostgreSQL connection string in `backend/.env`.

The local MVP uses a development user ID. Before public deployment, enable Supabase Auth, verify Supabase JWTs in FastAPI, derive user IDs from verified tokens (never trust a user ID supplied by the browser), and test RLS policies. The schema is a production starting point, not a substitute for an auth/security review.

## Environment variables

### backend/.env
- `DATABASE_URL`: defaults to local SQLite (`sqlite:///./nutritrack.db`)
- `OPENAI_API_KEY`: optional; keep this secret on the backend only
- `OPENAI_MODEL`: defaults to `gpt-4o-mini`
- `CORS_ORIGINS`: comma-separated frontend origins

### frontend/.env.local
- `NEXT_PUBLIC_API_URL`: defaults to `http://localhost:8000`
- Supabase public URL and anon key are optional until auth UI is enabled

## Project structure

```text
nutritrack-ai/
  frontend/       Next.js app
  backend/        FastAPI app
  supabase/       PostgreSQL schema + RLS starter
```

## Calorie calculation
Mifflin–St Jeor:
- Male equation: `10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5`
- Female equation: `10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161`

TDEE = BMR × activity multiplier. The goal adjustment is an estimate (+/- 300 kcal here), not a prescription. Users with medical needs, pregnancy, eating-disorder history, or who are under 18 should seek qualified professional guidance rather than rely on automated targets.

## Next steps
- Add Supabase Auth screens and JWT verification middleware
- Add barcode lookup and a verified nutrition catalogue
- Add explicit portion-size correction and confidence display
- Add tests, rate limiting, audit logging, consent and data export/deletion
- Wrap the responsive PWA with Capacitor for App Store distribution
- Use Electron/Tauri only if a native desktop installer is required
