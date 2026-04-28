# SportShield 🛡️

AI-powered sports media authenticity detector using forensic pixel analysis.

## Stack
- **Frontend:** React + TailwindCSS → Firebase Hosting
- **Backend:** Python FastAPI → Google Cloud Run
- **Database:** Firebase Firestore
- **Analysis:** Forensic image analysis (ELA, noise profiling, color channel correlation)

## Live Demo
- **Frontend:** https://virtual-promptwars-c2.web.app
- **Backend API:** https://sportshield-backend-fhckqmrhrq-uc.a.run.app

## Features
- Drag & drop image upload
- Error Level Analysis (ELA) for splice detection
- Noise pattern profiling (AI-generated images are too smooth)
- Color channel correlation analysis
- Regional variance inconsistency detection
- Authenticity score 0–100 with verdict: AUTHENTIC / SUSPICIOUS / TAMPERED
- Full verification history stored in Firestore

## Run Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8080
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:8080` in `frontend/.env`.
