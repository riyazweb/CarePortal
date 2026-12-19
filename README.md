# 🏥 CarePortal — Healthcare Management System

A full-stack Healthcare Backend & Clinical UI built with **Django**, **Django REST Framework**, **PostgreSQL**, **JWT**, and **React + Tailwind CSS**.

---

## 📸 Screenshots (Status & APIs)

| 🟢 Live API Status (`/status`) | 📘 Swagger API Docs (`/api/docs/`) |
| :---: | :---: |
| ![API Status](docs/status.png) | ![Swagger Docs](docs/swagger.png) |

### ![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white) **All 16 APIs Tested & Verified in Postman (0 Errors)**
> **I tested every endpoint end-to-end in Postman against PostgreSQL.** You can inspect the exported test run proof in [`CarePortal Healthcare API.postman_test_run.json`](CarePortal%20Healthcare%20API.postman_test_run.json) or import [`CarePortal_Postman_Collection.json`](CarePortal_Postman_Collection.json) to run it yourself.

---

## 📱 App Pages Preview

| 🏠 Home | 🧑‍⚕️ Patients | 🩺 Doctors | 🔗 Mappings | 🤖 Triage |
| :---: | :---: | :---: | :---: | :---: |
| ![Home](docs/home.png) | ![Patients](docs/patients.png) | ![Doctors](docs/doctors.png) | ![Mappings](docs/mappings.png) | ![Triage](docs/triage.png) |

---

## 🌐 URLs & Where to Use

### ☁️ Group 1: Live Deployed URLs (Render)
| Resource | URL |
| :--- | :--- |
| **CarePortal Web App** | `https://careportal-ui.onrender.com` |
| **Live API Status Page** | `https://careportal-ui.onrender.com/status` |
| **Swagger API Docs** | `https://careportal-api-5nzu.onrender.com/api/docs/` |
| **ReDoc API Docs** | `https://careportal-api-5nzu.onrender.com/api/redoc/` |
| **Server Health JSON** | `https://careportal-api-5nzu.onrender.com/api/health/` |

### 💻 Group 2: Localhost URLs (Local / Docker)
| Resource | URL |
| :--- | :--- |
| **CarePortal Web App** | `http://localhost:5173` |
| **Live API Status Page** | `http://localhost:5173/status` |
| **Swagger API Docs** | `http://127.0.0.1:8000/api/docs/` |
| **Server Health JSON** | `http://127.0.0.1:8000/api/health/` |

---

## ⚡ Quick Setup

### 🐳 Option 1: Run with Docker (1 Command)
```bash
git clone https://github.com/riyazweb/CarePortal.git
cd CarePortal
docker compose up --build
```
Starts PostgreSQL 17, runs migrations, seeds **484 doctors**, and launches Backend (`:8000`) + Frontend (`:5173`).

### 🛠️ Option 2: Run Locally (PostgreSQL + Django + React)
1. **Clone & Setup Backend**:
   ```bash
   git clone https://github.com/riyazweb/CarePortal.git
   cd CarePortal/backend
   python -m venv venv
   # Windows: .\venv\Scripts\activate  |  Mac/Linux: source venv/bin/activate
   pip install -r requirements.txt
   ```
2. **Configure `.env`** (copy `.env.example` to `.env` and add your PostgreSQL credentials):
   ```env
   SECRET_KEY=your-secret-key
   DEBUG=True
   DB_ENGINE=django.db.backends.postgresql
   DB_NAME=healthcare_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=5432
   ```
3. **Migrate, Seed 484 Doctors & Start Server**:
   ```bash
   python manage.py migrate
   python manage.py import_doctors "doctors/data/healthcare_professional_dataset.csv"
   python manage.py runserver
   ```
4. **Start Frontend** (in a second terminal):
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

### 🚀 Option 3: Deploy on Render
1. Push your fork to GitHub.
2. Open [dashboard.render.com](https://dashboard.render.com) → **New + → Blueprint** → connect your repo (`render.yaml` sets up PostgreSQL, Django, and React automatically).

---

## ✅ Assignment Requirements Checklist

- [x] **Django & Django REST Framework (DRF)** backend
- [x] **PostgreSQL** database (`psycopg2-binary`)
- [x] **JWT Authentication** via `djangorestframework-simplejwt`
- [x] **RESTful APIs** for Auth, Patients, Doctors & Mappings
- [x] **Django ORM** models & migrations (zero raw SQL)
- [x] **Error Handling & Validation** (global JSON handler, duplicate checks, 3+ digit strong passwords, rate limiting)
- [x] **Environment Variables** via `python-decouple` (`.env`)
- [x] **Clean App Structure** (`users`, `patients`, `doctors`, `mappings`)
- [x] **Tested** via `manage.py test`, Swagger (`/api/docs/`), and Postman

---

## 🔌 API Endpoints

> Include `Authorization: Bearer <access_token>` on all protected endpoints.

### 1. 🔐 Authentication
- `POST /api/auth/register/` — Register (`name`, `email`, `password`)
- `POST /api/auth/login/` — Login & receive JWT `access` / `refresh` tokens

### 2. 🧑‍⚕️ Patients *(Owner-Scoped)*
- `POST /api/patients/` — Add patient
- `GET /api/patients/` — List your patients (paginated)
- `GET /api/patients/<id>/` — Get patient details
- `PUT /api/patients/<id>/` — Update patient
- `DELETE /api/patients/<id>/` — Delete patient

### 3. 🩺 Doctors *(484 Seeded, Creator-Protected Edit/Delete)*
- `POST /api/doctors/` — Add doctor
- `GET /api/doctors/` — List all doctors (paginated, filter by `?city=`, `?specialization=`, `?search=`)
- `GET /api/doctors/<id>/` — Get doctor details
- `PUT /api/doctors/<id>/` — Update doctor (creator only)
- `DELETE /api/doctors/<id>/` — Delete doctor (creator only)

### 4. 🔗 Patient–Doctor Mappings
- `POST /api/mappings/` — Assign doctor to patient (unique `(patient, doctor)`)
- `GET /api/mappings/` — List all mappings
- `GET /api/mappings/<patient_id>/` — List doctors assigned to a patient
- `DELETE /api/mappings/<id>/` — Remove mapping

---

## ✨ Extra Features & 🤖 Generative AI (`Bytes ai`)

### 🌟 Extra Platform Features
- **484-Doctor Dataset**: Pre-loaded specialists across 10 cities with **Bangalore** selected by default, hospital names, and consultation fees (`₹`).
- **Disease & History Matching**: Typing a symptom/disease (e.g. `gallstone`, `pcos`, `back pain`) or selecting a patient with medical history automatically highlights **Recommended** doctors.
- **Mobile-First UI & Dark Mode**: Bottom mobile tab bar, **Appearance** Light/Dark toggle, CSV Export, and Print Summary.
- **Interactive Quick Tour**: First-visit spotlight + auto-mouse tour with big subtitle captions.
- **Production Hardening**: Swagger UI (`/api/docs/`), rate limiting (`10/min` on Auth), pagination (`page_size=20`), Docker Compose, and `render.yaml`.

### 🤖 Generative AI (`Bytes ai`) & Free Setup
- **Bytes ai Search** (`POST /api/ai/search/`): Ask plain-English questions or search across patients, doctors, and mappings.
- **Symptom Triage** (`POST /api/ai/recommend/`): Matches symptoms & medical history to specialists with 1-click assignment.
- **Clinical Chat Assistant** (`POST /api/ai/agent/`): ChatGPT-style assistant with inline forms to create patients or assign doctors.

**How to Enable Free Gemini AI Key:**
1. Go to [Google AI Studio](https://aistudio.google.com/) and sign in.
2. Click **Get API key → Create API key** and copy it.
3. Add it to `backend/.env` (or Render → `careportal-api` → **Environment**):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(If no key is set or quota is exceeded, CarePortal automatically uses its built-in clinical matcher.)*

---

## 🧪 Postman Test Run Proof

- **Collection**: [`CarePortal_Postman_Collection.json`](CarePortal_Postman_Collection.json)
- **Exported Test Run Results**: [`CarePortal Healthcare API.postman_test_run.json`](CarePortal%20Healthcare%20API.postman_test_run.json)
