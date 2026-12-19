<h1><img src="frontend/public/images/favicon.svg" width="26" height="26" alt="CarePortal" /> CarePortal — Healthcare Management System</h1>

A simple, secure Healthcare Backend and Web App built with **Django**, **Django REST Framework**, **PostgreSQL**, **JWT**, and **React + Tailwind CSS**.

---

<p align="center">
  <img width="720" alt="CarePortal Demo" src="https://github.com/user-attachments/assets/e2246239-8807-430d-80ad-15ac92c5917b" />
</p>

## 📸 Screenshots (Status & API Docs)

### 🟢 Live API Status (`/status`)
<p align="center">
  <img width="720" alt="Live API Status" src="https://github.com/user-attachments/assets/3fa4f495-da7d-4b48-b14a-04fe5c6aeba3" />
</p>

### 📘 Swagger API Docs (`/api/docs/`)
<p align="center">
  <img width="720" alt="Swagger API Docs" src="https://github.com/user-attachments/assets/135f65a0-a4c3-4735-9da1-5ba3a8137005" />
</p>

### ![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white) **All 16 APIs Tested & Passed in Postman (0 Errors)**
> **Every API endpoint was tested and verified in Postman with PostgreSQL.**  
> View the saved test report in [`CarePortal Healthcare API.postman_test_run.json`](CarePortal%20Healthcare%20API.postman_test_run.json) or import [`CarePortal_Postman_Collection.json`](CarePortal_Postman_Collection.json).

---

## 🧰 Tech Stack & Tools Used

<p align="left">
  <img height="36" alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img height="36" alt="Django" src="https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white" />
  <img height="36" alt="DRF" src="https://img.shields.io/badge/DRF-A30000?style=for-the-badge&logo=django&logoColor=white" />
  <img height="36" alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img height="36" alt="JWT" src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
  <img height="36" alt="Swagger" src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" />
  <img height="36" alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img height="36" alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img height="36" alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img height="36" alt="Gemini AI" src="https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" />
  <img height="36" alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <img height="36" alt="Render" src="https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black" />
</p>

---

## 🌐 Live & Local URLs

### ☁️ Group 1: Live Deployed URLs (Render)
| Page / Endpoint | URL |
| :--- | :--- |
| **CarePortal Web App** | `https://careportal-ui.onrender.com` |
| **Live API Status Page** | `https://careportal-ui.onrender.com/status` |
| **Swagger API Docs** | `https://careportal-api-5nzu.onrender.com/api/docs/` |
| **ReDoc API Docs** | `https://careportal-api-5nzu.onrender.com/api/redoc/` |
| **Server Health JSON** | `https://careportal-api-5nzu.onrender.com/api/health/` |

### 💻 Group 2: Localhost URLs (On Your PC)
| Page / Endpoint | URL |
| :--- | :--- |
| **CarePortal Web App** | `http://localhost:5173` |
| **Live API Status Page** | `http://localhost:5173/status` |
| **Swagger API Docs** | `http://127.0.0.1:8000/api/docs/` |
| **Server Health JSON** | `http://127.0.0.1:8000/api/health/` |

---

## 📱 App Pages Preview

| 🏠 Home Dashboard | 🧑‍⚕️ Patients Management |
| :---: | :---: |
| <img width="100%" alt="Home Dashboard" src="https://github.com/user-attachments/assets/d960c3fc-7250-431f-befd-32b0cb29aa8f" /> | <img width="100%" alt="Patients Management" src="https://github.com/user-attachments/assets/38318cee-5547-47c9-b56e-0701123d783b" /> |

| 🩺 Doctors Roster (484+ Specialists) | 🔗 Patient–Doctor Mappings |
| :---: | :---: |
| <img width="100%" alt="Doctors Roster" src="https://github.com/user-attachments/assets/d4c82153-023c-4400-adb0-cad6bfdd0cc7" /> | <img width="100%" alt="Patient-Doctor Mappings" src="https://github.com/user-attachments/assets/f54914a8-2346-41d7-a05b-a4dc7041c09b" /> |

| 💬 Clinical Triage & Chat Assistant |
| :---: |
| <img width="60%" alt="Clinical Triage Assistant" src="https://github.com/user-attachments/assets/a63f1038-4ef1-4a1f-9d75-d9c2bebc7013" /> |

---

## 🔌 API Endpoints

> Add `Authorization: Bearer <access_token>` header on all protected endpoints.

### 1. 🔐 Authentication
- `POST /api/auth/register/` — Create account (`name`, `email`, `password`)
- `POST /api/auth/login/` — Sign in and get JWT `access` & `refresh` tokens

### 2. 🧑‍⚕️ Patients *(Only Your Own Patients)*
- `POST /api/patients/` — Add a new patient
- `GET /api/patients/` — List your patients (paginated)
- `GET /api/patients/<id>/` — View one patient
- `PUT /api/patients/<id>/` — Update patient details
- `DELETE /api/patients/<id>/` — Delete patient

### 3. 🩺 Doctors *(484 Seeded, Creator-Protected Edit/Delete)*
- `POST /api/doctors/` — Add a new doctor
- `GET /api/doctors/` — List all doctors (paginated, filter by `?city=`, `?specialization=`, `?search=`)
- `GET /api/doctors/<id>/` — View one doctor
- `PUT /api/doctors/<id>/` — Update doctor (creator only)
- `DELETE /api/doctors/<id>/` — Delete doctor (creator only)

### 4. 🔗 Patient–Doctor Mappings
- `POST /api/mappings/` — Assign a doctor to a patient (blocks duplicates)
- `GET /api/mappings/` — List all mappings
- `GET /api/mappings/<patient_id>/` — List all doctors assigned to one patient
- `DELETE /api/mappings/<id>/` — Remove a doctor from a patient

---

## ⚡ Easy Setup Guide

### 🐳 Option 1: Run with Docker (1 Command)
```bash
git clone https://github.com/riyazweb/CarePortal.git
cd CarePortal
docker compose up --build
```
This automatically starts PostgreSQL, creates tables, loads **484 doctors**, and runs the Backend (`:8000`) and Frontend (`:5173`).

### 🛠️ Option 2: Run Locally (PostgreSQL + Django + React)
1. **Setup Backend**:
   ```bash
   git clone https://github.com/riyazweb/CarePortal.git
   cd CarePortal/backend
   python -m venv venv
   # Windows: .\venv\Scripts\activate  |  Mac/Linux: source venv/bin/activate
   pip install -r requirements.txt
   ```
2. **Add `.env` file** (copy `.env.example` to `.env` and add your PostgreSQL password):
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
3. **Create Tables, Load 484 Doctors & Start Backend**:
   ```bash
   python manage.py migrate
   python manage.py import_doctors "doctors/data/healthcare_professional_dataset.csv"
   python manage.py runserver
   ```
4. **Start Frontend** (open a second terminal):
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

### 🚀 Option 3: Deploy on Render
1. Push the code to your GitHub account.
2. Open [dashboard.render.com](https://dashboard.render.com) → **New + → Blueprint** → select this repo (`render.yaml` sets up PostgreSQL, Django, and React automatically).

---

## ✅ Assignment Checklist (100% Complete)

- ✅ **Django & DRF** backend
- ✅ **PostgreSQL** database (`psycopg2-binary`)
- ✅ **JWT Login & Register** (`djangorestframework-simplejwt`)
- ✅ **RESTful APIs** for Patients, Doctors & Mappings
- ✅ **Django ORM** models and migrations (no raw SQL)
- ✅ **Validation & Error Handling** (clear JSON errors, duplicate checks, 3+ digit strong passwords)
- ✅ **Environment Variables** kept safe in `.env` (`python-decouple`)
- ✅ **Clean Project Structure** (`users`, `patients`, `doctors`, `mappings`)
- ✅ **Tested** with `manage.py test`, Swagger (`/api/docs/`), and Postman

---

## 🌟 Extra Features & 🧬 Generative AI (`Bytes ai`)

### 🎯 Extra Platform Features
- 🩺 **484 Real Doctors Loaded**: Pre-loaded specialists across 10 cities with **Bangalore** selected by default, hospital names, and fees (`₹`).
- 🔍 **Smart Disease Search**: Search by symptom or disease (like `gallstone`, `pcos`, `back pain`) to find matching specialists right away.
- 🎯 **Auto-Recommendations**: When assigning a doctor to a patient, CarePortal reads the patient's medical history and highlights **Recommended** doctors at the top.
- 📊 **Export & Print**: Download patient lists as CSV or print clean patient summaries.
- 🌗 **Mobile-First & Dark Mode**: Bottom navigation bar for phones, Light/Dark **Appearance** toggle, and a **Quick Tour** with spotlight & subtitles.
- 🛡️ **Production Ready**: Swagger UI (`/api/docs/`), login rate limiting (`10/min`), pagination (`20` per page), Docker Compose, and `render.yaml`.

### 🧬 Generative AI (`Bytes ai`) & Free Setup
- 🔎 **Bytes ai Search** (`POST /api/ai/search/`): Ask normal questions or search across patients, doctors, and mappings in plain English.
- 🩻 **Symptom Triage** (`POST /api/ai/recommend/`): Checks symptoms and suggests matching doctors with 1-click assignment.
- 💬 **Clinical Chat Assistant** (`POST /api/ai/agent/`): ChatGPT-style helper with quick forms to add patients or assign doctors.

**How to get a free Gemini API key:**
1. Go to [Google AI Studio](https://aistudio.google.com/) and sign in.
2. Click **Get API key → Create API key** and copy it.
3. Add it to `backend/.env` (or Render → `careportal-api` → **Environment**):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(Works even without a key using the built-in smart fallback.)*

---

## 🧪 Postman Test Run Proof

- 📦 **Postman Collection**: [`CarePortal_Postman_Collection.json`](CarePortal_Postman_Collection.json)
- ✅ **Saved Test Run Proof**: [`CarePortal Healthcare API.postman_test_run.json`](CarePortal%20Healthcare%20API.postman_test_run.json)
