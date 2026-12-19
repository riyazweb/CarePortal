# CarePortal

A friendly, full-stack **Healthcare Management System** built with **Django**, **Django REST Framework**, **PostgreSQL**, **JWT Authentication**, and a responsive **React + Tailwind CSS** interface.

---

## What You Can Do
- **Register & Sign In**: Secure email-based accounts using JWT tokens (`djangorestframework-simplejwt`) and strong password validation.
- **Manage Patients**: Create, view, search, edit, export (CSV), print, and delete your own patient records.
- **Browse 484+ Doctors**: Filter specialists by city (**Bangalore** by default, plus 9 other cities), hospital, or specialization.
- **Smart Care Mappings**: Pair patients with doctors, prevent duplicate assignments, and get automatic specialist recommendations from a patient's medical history.
- **Bytes ai & Triage**: Search across your entire clinic database in plain English or run symptom triage with 1-click doctor assignment.
- **Interactive API Docs**: Explore and test every endpoint directly in your browser at `/api/docs/`.

---

## Quick Start

### 1. Run Locally (PostgreSQL + Django + React)
**Backend:**
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate
python manage.py import_doctors "doctors/data/healthcare_professional_dataset.csv"
python manage.py runserver
```

**Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (or `http://127.0.0.1:8000/api/docs/` for Swagger).

### 2. Run Everything with Docker
```powershell
docker compose up --build
```

### 3. Deploy to Render
Push to GitHub and connect via **New + → Blueprint** using `render.yaml` to automatically set up Render PostgreSQL, Django (`gunicorn`), and the React frontend.
