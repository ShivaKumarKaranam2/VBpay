<<<<<<< HEAD
# VBpay

VBpay is a React Native mobile app and FastAPI backend designed to help users pause, understand, and log UPI spending before and after payment handoff.

> This repository contains only the initial frontend and backend setup. Product features are intentionally not implemented yet.

## Repository status

- **Frontend:** Expo + React Native + TypeScript
- **Backend:** FastAPI + SQLAlchemy
- **Database:** SQLite for local development; PostgreSQL-ready through `DATABASE_URL`
- **Current milestone:** Runnable project scaffolds and backend health check
- **Product requirements:** Kept locally as `ViramBachatPay.md` and excluded from Git

## Project structure

```text
VBpay/
├── frontend/                 # Expo React Native app
│   ├── App.tsx               # Temporary setup screen
│   ├── app.json              # Expo app configuration
│   └── package.json
├── backend/                  # FastAPI service
│   ├── app/
│   │   ├── api/routes/       # API routers
│   │   ├── core/config.py    # Environment-backed settings
│   │   ├── db/session.py     # SQLAlchemy engine/session setup
│   │   └── main.py           # FastAPI application
│   ├── tests/                # Backend setup tests
│   └── requirements.txt
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm
- Python 3.11 or newer
- Android Studio or Expo Go for mobile development

## Frontend setup

```bash
cd frontend
npm install
npm run start
```

Useful commands:

```bash
npm run android
npm run ios
npm run web
npm run typecheck
```

## Backend setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`, and the setup health check is at `http://127.0.0.1:8000/health`.

Run backend tests:

```bash
pytest
```

To use PostgreSQL, set `DATABASE_URL` in `backend/.env`, for example:

```text
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/vbpay
```

## Daily update policy

Update this README whenever work is completed each day. Add a dated entry under **Daily progress** with:

- What was added or changed
- What was intentionally left for later
- Any setup or environment notes

## Daily progress

### 2026-12-25

- Created the Expo + React Native + TypeScript frontend scaffold.
- Created the FastAPI + SQLAlchemy backend scaffold.
- Added a backend health endpoint and setup test.
- Added SQLite local configuration and PostgreSQL-ready `DATABASE_URL` support.
- Kept `ViramBachatPay.md` local and excluded it from Git.

