# CarePortal — Healthcare Backend & UI

Full-stack Healthcare Management System built with **Django**, **Django REST Framework (DRF)**, **PostgreSQL**, **JWT (`djangorestframework-simplejwt`)**, and a **React + Tailwind CSS** UI.

## Project Structure

```text
WhatBytes/
├── backend/
│   ├── healthcare/      # Settings, URLs, exception handler, pagination, AI views
│   ├── users/           # Custom email-based User model & JWT Auth APIs
│   ├── patients/        # Patient model & user-scoped CRUD APIs
│   ├── doctors/         # Doctor model, CRUD APIs & CSV import command
│   ├── mappings/        # Patient-Doctor mapping model & APIs
│   ├── build.sh         # Render production build script
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/            # React + Vite + Tailwind CSS v4 UI
├── CarePortal_Postman_Collection.json
├── docker-compose.yml
└── render.yaml          # 1-click Render Blueprint (Postgres + Backend + Frontend)
```

---

## Option 1: Deploy to Render.com (Recommended for Live Demo)

### A. 1-Click Blueprint (`render.yaml`)
1. Push this repository to **GitHub**.
2. In [dashboard.render.com](https://dashboard.render.com), click **New + → Blueprint** and connect your GitHub repo.
3. Render automatically reads `render.yaml` and provisions:
   - **`careportal-db`**: Managed PostgreSQL database
   - **`careportal-api`**: Django + Gunicorn + WhiteNoise (`build.sh` runs `collectstatic`, `migrate`, and seeds 484 doctors)
   - **`careportal-ui`**: React Static Site connected to `careportal-api` via `VITE_API_BASE_URL`
4. *(Optional)* In `careportal-api` → **Environment**, add `GEMINI_API_KEY` for live Gemini AI triage/search.

### B. Manual Render Setup
1. **PostgreSQL**: Create a Render PostgreSQL instance and copy its **Internal Database URL**.
2. **Backend Web Service** (`Root Directory: backend`):
   - **Build Command**: `./build.sh`
   - **Start Command**: `gunicorn healthcare.wsgi:application`
   - **Env Vars**: `DATABASE_URL`, `SECRET_KEY`, `DEBUG=False`, `CORS_ALLOWED_ORIGINS=https://<your-frontend>.onrender.com`, `GEMINI_API_KEY`
3. **Frontend Static Site** (`Root Directory: frontend`):
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Rewrite Rule**: `/*` → `/index.html` (Rewrite)
   - **Env Var**: `VITE_API_BASE_URL=https://<your-backend>.onrender.com`

---

## Option 2: Run with Docker Compose (Local One-Command)

```powershell
docker compose up --build
```

- **Frontend UI**: `http://localhost:5173`
- **Status Page**: `http://localhost:5173/status`
- **Swagger Docs**: `http://localhost:8000/api/docs/`

---

## Option 3: Local Setup (PostgreSQL + Django + Vite)

### Backend
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate
python manage.py import_doctors "doctors/data/healthcare_professional_dataset.csv"
python manage.py runserver
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

---

## Complete API Endpoints Reference

Base URL: `http://127.0.0.1:8000` (local) or `https://<your-backend>.onrender.com` (Render).  
Include header `Authorization: Bearer <access_token>` on all protected endpoints.

### 1. Authentication APIs
| Method | Endpoint | Access | Body / Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Public (10/min) | `{ "name", "email", "password" }` — Register user & return JWT |
| `POST` | `/api/auth/login/` | Public (10/min) | `{ "email", "password" }` — Authenticate & return `access` + `refresh` JWT |
| `POST` | `/api/auth/refresh/` | Public | `{ "refresh" }` — Refresh access token |
| `GET` | `/api/auth/me/` | Authenticated | Current user profile |

### 2. Patient Management APIs *(Owner-Scoped)*
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/patients/` | Authenticated | Add a new patient (`name`, `age`, `gender`, `phone`, optional `email`, `address`, `medical_history`) |
| `GET` | `/api/patients/` | Authenticated | List patients created by current user (paginated, supports `?search=`, `?gender=`, `?ordering=`) |
| `GET` | `/api/patients/<id>/` | Authenticated | Get patient details |
| `PUT` | `/api/patients/<id>/` | Authenticated | Update patient details |
| `DELETE` | `/api/patients/<id>/` | Authenticated | Delete patient record |

### 3. Doctor Management APIs
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/doctors/` | Authenticated | Add a doctor (`name`, `specialization`, `email`, optional `phone`, `experience_years`, `city`, `location`, `hospital`, `fees`, `bio`) |
| `GET` | `/api/doctors/` | Authenticated | List all doctors (paginated, supports `?city=`, `?specialization=`, `?search=`, `?ordering=`) |
| `GET` | `/api/doctors/<id>/` | Authenticated | Get doctor details |
| `PUT` | `/api/doctors/<id>/` | Creator Only | Update doctor details |
| `DELETE` | `/api/doctors/<id>/` | Creator Only | Delete doctor record |

### 4. Patient-Doctor Mapping APIs
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/mappings/` | Authenticated | Assign doctor to patient (`{ "patient", "doctor", "notes" }`) |
| `GET` | `/api/mappings/` | Authenticated | List all mappings for your patients |
| `GET` | `/api/mappings/<patient_id>/` | Authenticated | List all doctors assigned to a specific patient |
| `DELETE` | `/api/mappings/<id>/` | Authenticated | Remove a doctor from a patient |

### 5. Docs, Health & AI Endpoints
- `GET /api/docs/` — Interactive Swagger UI
- `GET /api/redoc/` — ReDoc API documentation
- `GET /api/health/` — Server & PostgreSQL health check
- `POST /api/ai/recommend/` — Symptom triage & specialist recommendation
- `POST /api/ai/agent/` — Natural-language clinical action agent
- `POST /api/ai/search/` — Database-wide AI search (**Bytes ai**)
