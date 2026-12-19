from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from doctors.models import Doctor
from mappings.models import PatientDoctorMapping
from patients.models import Patient

User = get_user_model()


class HealthcareAPITestSuite(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = "/api/auth/register/"
        self.login_url = "/api/auth/login/"

    def _create_and_auth_user(self, name="Dr. Admin", email="admin@clinic.com", password="StrongPassword123!"):
        res = self.client.post(
            self.register_url,
            {"name": name, "email": email, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        token = res.data["access"]
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return client, res.data["user"]

    def test_auth_register_duplicate_and_login(self):
        client, _ = self._create_and_auth_user()
        dup = self.client.post(
            self.register_url,
            {"name": "Duplicate", "email": "admin@clinic.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        login = self.client.post(
            self.login_url,
            {"email": "admin@clinic.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("access", login.data)
        self.assertIn("refresh", login.data)

        # Weak / common password or fewer than 3 digits rejected on register
        weak = self.client.post(
            self.register_url,
            {"name": "Weak User", "email": "weak@clinic.com", "password": "password123"},
            format="json",
        )
        self.assertEqual(weak.status_code, status.HTTP_400_BAD_REQUEST)

        few_digits = self.client.post(
            self.register_url,
            {"name": "Few Digits", "email": "digits@clinic.com", "password": "StrongPassword12!"},
            format="json",
        )
        self.assertEqual(few_digits.status_code, status.HTTP_400_BAD_REQUEST)

        # Swagger UI available at /api/docs/
        docs = APIClient().get("/api/docs/")
        self.assertEqual(docs.status_code, status.HTTP_200_OK)

        unauth = APIClient().get("/api/patients/")
        self.assertEqual(unauth.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_patient_crud_and_ownership_isolation(self):
        client1, _ = self._create_and_auth_user(email="u1@clinic.com")
        client2, _ = self._create_and_auth_user(email="u2@clinic.com")

        create_res = client1.post(
            "/api/patients/",
            {
                "name": "Alice Walker",
                "age": 34,
                "gender": "Female",
                "phone": "555-0101",
                "medical_history": "Mild asthma",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        patient_id = create_res.data["id"]

        # User 2 cannot see User 1's patient
        list_u2 = client2.get("/api/patients/")
        self.assertEqual(list_u2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_u2.data["results"]), 0)

        detail_u2 = client2.get(f"/api/patients/{patient_id}/")
        self.assertEqual(detail_u2.status_code, status.HTTP_404_NOT_FOUND)

        # User 1 can update and delete
        upd = client1.put(
            f"/api/patients/{patient_id}/",
            {"name": "Alice W.", "age": 35, "gender": "Female", "phone": "555-0101"},
            format="json",
        )
        self.assertEqual(upd.status_code, status.HTTP_200_OK)
        self.assertEqual(upd.data["age"], 35)

        delete_res = client1.delete(f"/api/patients/{patient_id}/")
        self.assertEqual(delete_res.status_code, status.HTTP_204_NO_CONTENT)

    def test_doctor_crud_and_mappings_and_ai(self):
        client, user = self._create_and_auth_user(email="care@clinic.com")

        doc_res = client.post(
            "/api/doctors/",
            {
                "name": "Marcus Chen",
                "specialization": "Cardiology",
                "email": "m.chen@hospital.org",
                "phone": "555-0202",
                "experience_years": 12,
            },
            format="json",
        )
        self.assertEqual(doc_res.status_code, status.HTTP_201_CREATED)
        doctor_id = doc_res.data["id"]

        pat_res = client.post(
            "/api/patients/",
            {"name": "Robert Stone", "age": 52, "gender": "Male", "phone": "555-0303"},
            format="json",
        )
        patient_id = pat_res.data["id"]

        # Assign mapping
        map_res = client.post(
            "/api/mappings/",
            {"patient": patient_id, "doctor": doctor_id, "notes": "Annual cardiac check"},
            format="json",
        )
        self.assertEqual(map_res.status_code, status.HTTP_201_CREATED)
        mapping_id = map_res.data["id"]

        # Prevent duplicate mapping
        dup_map = client.post(
            "/api/mappings/",
            {"patient": patient_id, "doctor": doctor_id},
            format="json",
        )
        self.assertEqual(dup_map.status_code, status.HTTP_400_BAD_REQUEST)

        # List doctors assigned to specific patient
        by_patient = client.get(f"/api/mappings/{patient_id}/")
        self.assertEqual(by_patient.status_code, status.HTTP_200_OK)
        self.assertEqual(len(by_patient.data), 1)
        self.assertEqual(by_patient.data[0]["doctor_details"]["name"], "Marcus Chen")

        # AI triage recommendation
        ai_res = client.post(
            "/api/ai/recommend/",
            {"patient_id": patient_id, "symptoms": "chest tightness and palpitations"},
            format="json",
        )
        self.assertEqual(ai_res.status_code, status.HTTP_200_OK)
        self.assertIn("Cardiology", ai_res.data["recommended_specialties"])

        # AI Care Agent create patient + summary
        agent_create = client.post(
            "/api/ai/agent/",
            {"instruction": "Add patient Jane Doe, 29, Female, 555-0404"},
            format="json",
        )
        self.assertEqual(agent_create.status_code, status.HTTP_200_OK)
        self.assertEqual(agent_create.data["action"], "create_patient")
        self.assertTrue(agent_create.data["refresh_needed"])

        agent_summary = client.post(
            "/api/ai/agent/",
            {"instruction": "Summarize clinic status"},
            format="json",
        )
        self.assertEqual(agent_summary.status_code, status.HTTP_200_OK)
        self.assertIn("2 patients", agent_summary.data["reply"])

        ai_search = client.post(
            "/api/ai/search/",
            {"query": "Cardiology"},
            format="json",
        )
        self.assertEqual(ai_search.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(ai_search.data["doctors"]), 1)

        ai_hi = client.post(
            "/api/ai/search/",
            {"query": "hi"},
            format="json",
        )
        self.assertEqual(ai_hi.status_code, status.HTTP_200_OK)
        self.assertTrue(len(ai_hi.data["summary"]) > 10)

        # Doctor creator-only edit/delete protection
        client_other, _ = self._create_and_auth_user(email="other@clinic.com")
        self.assertEqual(client_other.get(f"/api/doctors/{doctor_id}/").status_code, status.HTTP_200_OK)
        self.assertEqual(
            client_other.delete(f"/api/doctors/{doctor_id}/").status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Remove mapping
        del_map = client.delete(f"/api/mappings/{mapping_id}/")
        self.assertEqual(del_map.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(PatientDoctorMapping.objects.count(), 0)
