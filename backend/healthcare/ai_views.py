import json
import re
import urllib.error
import urllib.request
from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from doctors.models import Doctor
from doctors.serializers import DoctorSerializer
from mappings.models import PatientDoctorMapping
from mappings.serializers import PatientDoctorMappingSerializer
from patients.models import Patient
from patients.serializers import PatientSerializer


SPECIALTY_KEYWORDS = {
    "GastroIntestinal Surgeon": [
        "gallbladder", "gallstone", "appendix", "hernia", "colon", "bowel",
        "gi", "pancreas", "liver", "stomach", "abdomen", "ulcer", "intestinal", "fistula", "piles",
    ],
    "Gastroenterologist": [
        "stomach", "abdomen", "liver", "acid", "reflux", "gerd", "ulcer",
        "gastritis", "digestion", "constipation", "diarrhea", "jaundice", "nausea", "bloating", "ibs", "gastro",
    ],
    "General Physician": [
        "fever", "cold", "flu", "cough", "fatigue", "weakness", "viral",
        "infection", "allergy", "asthma", "headache", "checkup", "dengue", "malaria", "typhoid",
    ],
    "General Surgeon": [
        "surgery", "hernia", "appendix", "lump", "cyst", "abscess", "tumor",
        "wound", "biopsy", "piles", "hemorrhoids", "varicose", "lipoma",
    ],
    "Gynecologist/Obstetrician": [
        "pregnancy", "pregnant", "period", "menstrual", "pcos", "pcod",
        "uterus", "ovary", "pelvic", "fertility", "prenatal", "maternity", "gynec", "fibroid", "cramps",
    ],
    "Internal Medicine": [
        "diabetes", "hypertension", "blood pressure", "bp", "cholesterol",
        "thyroid", "kidney", "anemia", "chronic", "arthritis", "autoimmune", "heart", "glucose",
    ],
    "Laparoscopic Surgeon": [
        "laparoscopic", "gallstone", "gallbladder", "appendix", "hernia",
        "keyhole", "minimally invasive", "bariatric", "weight loss",
    ],
    "Pain Management Specialist": [
        "pain", "chronic pain", "back pain", "neck pain", "sciatica",
        "nerve pain", "neuropathy", "migraine", "joint pain", "fibromyalgia", "spine", "knee pain",
    ],
    "Plastic Surgeon": [
        "burn", "scar", "keloid", "reconstructive", "skin graft", "cleft",
        "cosmetic", "facial", "trauma", "hand injury", "rhinoplasty", "wound",
    ],
    "Cardiology": ["chest", "heart", "palpitation", "bp", "hypertension", "cardiac", "pulse"],
    "Dermatology": ["skin", "rash", "itch", "acne", "eczema", "allergy", "lesion"],
    "Neurology": ["headache", "migraine", "dizzy", "seizure", "nerve", "numbness", "memory"],
    "Orthopedics": ["bone", "joint", "knee", "back", "fracture", "sprain", "shoulder"],
    "Pediatrics": ["child", "infant", "kid", "growth", "vaccination", "pediatric"],
}


def _call_gemini_json(api_key, prompt):
    """Call Gemini 3.8 Flash (with Gemini 2.5 Flash fallback on timeout) and parse JSON."""
    payload = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3},
        }
    ).encode("utf-8")

    last_error = None
    for model_name, timeout_sec in [
        ("gemini-3.8-flash", 8),
        ("gemini-flash-latest", 8),
        ("gemini-3.7-flash", 8),
    ]:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model_name}:generateContent?key={api_key}"
        )
        req = urllib.request.Request(
            url,
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(raw_text)
        except (urllib.error.URLError, KeyError, ValueError, TimeoutError) as exc:
            last_error = exc
            continue

    raise last_error or ValueError("Gemini request failed.")


def _heuristic_recommendation(patient, symptoms, doctors):
    text = f"{symptoms} {patient.medical_history if patient else ''}".lower()
    matched_specialties = []
    for specialty, keywords in SPECIALTY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text)
        if score > 0:
            matched_specialties.append((score, specialty))

    if patient and patient.age <= 14:
        matched_specialties.append((2, "Pediatrics"))

    matched_specialties.sort(reverse=True)
    target_specialties = [s for _, s in matched_specialties[:2]] or ["General Medicine"]

    recommended_doctors = [
        d for d in doctors if any(spec.lower() in d.specialization.lower() for spec in target_specialties)
    ]
    if not recommended_doctors:
        recommended_doctors = list(doctors[:3])

    patient_label = f"{patient.name} ({patient.age}y, {patient.gender})" if patient else "General Inquiry"
    summary = (
        f"Clinical Triage for {patient_label}: Based on the reported symptoms "
        f"({symptoms.strip()}), the primary recommended specialties are "
        f"{', '.join(target_specialties)}. Please review the suggested specialists below "
        f"and assign the most appropriate doctor."
    )

    return {
        "mode": "smart-triage",
        "recommended_specialties": target_specialties,
        "summary": summary,
        "recommended_doctors": DoctorSerializer(recommended_doctors[:3], many=True).data,
    }


def _gemini_recommendation(api_key, patient, symptoms, doctors):
    doctors_catalog = [
        {
            "id": d.id,
            "name": d.name,
            "specialization": d.specialization,
            "experience_years": d.experience_years,
        }
        for d in doctors[:25]
    ]
    patient_info = (
        f"Name: {patient.name}, Age: {patient.age}, Gender: {patient.gender}, "
        f"Medical History: {patient.medical_history or 'None recorded'}"
        if patient
        else "No specific patient selected"
    )
    prompt = (
        "You are a concise healthcare triage assistant. Given the patient info, symptoms, "
        "and available doctors list, return ONLY valid JSON with keys: "
        '"recommended_specialties" (array of 1-2 strings), '
        '"summary" (2-3 sentence clinical triage note, non-diagnostic), and '
        '"recommended_doctor_ids" (array of up to 3 matching doctor IDs from the list).\n\n'
        f"Patient: {patient_info}\n"
        f"Symptoms / Notes: {symptoms}\n"
        f"Available Doctors: {json.dumps(doctors_catalog)}"
    )

    parsed = _call_gemini_json(api_key, prompt)
    ids = parsed.get("recommended_doctor_ids", [])
    matched = [d for d in doctors if d.id in ids] or list(doctors[:3])

    return {
        "mode": "gemini-3.8-flash",
        "recommended_specialties": parsed.get("recommended_specialties", []),
        "summary": parsed.get("summary", ""),
        "recommended_doctors": DoctorSerializer(matched[:3], many=True).data,
    }


class AIClinicalAssistantView(APIView):
    """POST /api/ai/recommend/ - AI clinical triage & doctor recommendation."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        symptoms = (request.data.get("symptoms") or "").strip()
        patient_id = request.data.get("patient_id")

        if len(symptoms) < 3:
            return Response(
                {"error": True, "message": "Please describe symptoms or clinical notes (at least 3 characters)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        patient = None
        if patient_id:
            patient = get_object_or_404(Patient, pk=patient_id, created_by=request.user)

        doctors = list(Doctor.objects.all())
        api_key = getattr(settings, "GEMINI_API_KEY", "")

        if api_key:
            try:
                result = _gemini_recommendation(api_key, patient, symptoms, doctors)
                return Response(result, status=status.HTTP_200_OK)
            except (urllib.error.URLError, KeyError, ValueError, TimeoutError):
                pass

        result = _heuristic_recommendation(patient, symptoms, doctors)
        return Response(result, status=status.HTTP_200_OK)


def _local_agent_plan(instruction, patients, doctors, mappings):
    """Deterministic fallback intent parser when GEMINI_API_KEY is not configured."""
    lower = instruction.lower()

    if any(w in lower for w in ["summary", "status", "overview", "how many", "unassigned", "list"]):
        unassigned = [p.name for p in patients if p.doctor_mappings.count() == 0]
        reply = (
            f"Clinic Summary: You have {len(patients)} patients, {len(doctors)} doctors, "
            f"and {len(mappings)} active mappings."
        )
        if unassigned:
            reply += f" Unassigned patients: {', '.join(unassigned[:5])}."
        return {"action": "answer", "params": {}, "reply": reply}

    if "assign" in lower:
        matched_patient = next((p for p in patients if p.name.lower() in lower), None)
        matched_doctor = next((d for d in doctors if d.name.lower() in lower), None)
        if matched_patient and matched_doctor:
            return {
                "action": "assign_doctor",
                "params": {
                    "patient_id": matched_patient.id,
                    "doctor_id": matched_doctor.id,
                    "notes": "Assigned via CarePortal AI Agent",
                },
                "reply": f"Assigning Dr. {matched_doctor.name} to {matched_patient.name}.",
            }
        return {
            "action": "answer",
            "params": {},
            "reply": "To assign a doctor, include both the existing patient's name and doctor's name in your request.",
        }

    if "add patient" in lower or "create patient" in lower:
        age_match = re.search(r"\b(\d{1,3})\b", instruction)
        phone_match = re.search(r"(\d[\d\-\s]{6,}\d)", instruction)
        gender = "Female" if "female" in lower else "Other" if "other" in lower else "Male"
        name_part = re.sub(r"(?i)add patient|create patient", "", instruction).split(",")[0].strip()
        if len(name_part) >= 2 and age_match:
            return {
                "action": "create_patient",
                "params": {
                    "name": name_part[:120],
                    "age": int(age_match.group(1)),
                    "gender": gender,
                    "phone": phone_match.group(1).strip() if phone_match else "555-0100",
                    "medical_history": "",
                },
                "reply": f"Creating patient record for {name_part}.",
            }

    return {
        "action": "answer",
        "params": {},
        "reply": (
            "I can summarize your clinic status, assign an existing doctor to a patient, "
            "or create a patient (e.g. 'Add patient John Doe, 42, Male, 555-0199'). "
            "Add GEMINI_API_KEY in backend/.env to enable full Gemini natural-language reasoning."
        ),
    }


def _gemini_agent_plan(api_key, instruction, patients, doctors, mappings):
    context = {
        "patients": [{"id": p.id, "name": p.name, "age": p.age, "gender": p.gender} for p in patients[:30]],
        "doctors": [{"id": d.id, "name": d.name, "specialization": d.specialization} for d in doctors[:30]],
        "mappings_count": len(mappings),
    }
    prompt = (
        "You are CarePortal's Gemini AI Clinical Agent. Interpret the user's request and return ONLY valid JSON "
        "with keys: 'action', 'params', and 'reply'.\n"
        "Allowed 'action' values:\n"
        "1. 'create_patient' -> params: {name, age (int), gender ('Male'|'Female'|'Other'), phone, email (optional), medical_history (optional)}\n"
        "2. 'create_doctor' -> params: {name, specialization, email, phone, experience_years (int), bio (optional)}\n"
        "3. 'assign_doctor' -> params: {patient_id (int), doctor_id (int), notes (optional)}\n"
        "4. 'answer' -> params: {} (use for questions, summaries, or when required fields are missing)\n\n"
        f"Clinic Context: {json.dumps(context)}\n"
        f"User Request: {instruction}"
    )
    return _call_gemini_json(api_key, prompt)


class AICareAgentView(APIView):
    """POST /api/ai/agent/ - Gemini AI Agent that executes clinical tasks via Django ORM."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        instruction = (request.data.get("instruction") or "").strip()
        if len(instruction) < 3:
            return Response(
                {"error": True, "message": "Please enter an instruction for the AI agent."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        patients = list(Patient.objects.filter(created_by=request.user))
        doctors = list(Doctor.objects.all())
        mappings = list(PatientDoctorMapping.objects.filter(patient__created_by=request.user))

        api_key = getattr(settings, "GEMINI_API_KEY", "")
        mode = "local-agent"
        plan = None

        if api_key:
            try:
                plan = _gemini_agent_plan(api_key, instruction, patients, doctors, mappings)
                mode = "gemini-3.8-flash"
            except (urllib.error.URLError, KeyError, ValueError, TimeoutError):
                plan = None

        if plan is None:
            plan = _local_agent_plan(instruction, patients, doctors, mappings)

        action = plan.get("action", "answer")
        params = plan.get("params") or {}
        reply = plan.get("reply") or "Done."
        created_record = None
        refresh_needed = False

        if action == "create_patient":
            serializer = PatientSerializer(data=params)
            serializer.is_valid(raise_exception=True)
            patient = serializer.save(created_by=request.user)
            created_record = PatientSerializer(patient).data
            reply = f"Created patient record for {patient.name} ({patient.age}y, {patient.gender})."
            refresh_needed = True

        elif action == "create_doctor":
            serializer = DoctorSerializer(data=params)
            serializer.is_valid(raise_exception=True)
            doctor = serializer.save(created_by=request.user)
            created_record = DoctorSerializer(doctor).data
            reply = f"Added Dr. {doctor.name} ({doctor.specialization}) to the roster."
            refresh_needed = True

        elif action == "assign_doctor":
            payload = {
                "patient": params.get("patient_id"),
                "doctor": params.get("doctor_id"),
                "notes": params.get("notes", ""),
            }
            serializer = PatientDoctorMappingSerializer(data=payload, context={"request": request})
            serializer.is_valid(raise_exception=True)
            mapping = serializer.save(assigned_by=request.user)
            created_record = PatientDoctorMappingSerializer(mapping).data
            reply = f"Assigned Dr. {mapping.doctor.name} to {mapping.patient.name}."
            refresh_needed = True

        return Response(
            {
                "mode": mode,
                "action": action,
                "reply": reply,
                "data": created_record,
                "refresh_needed": refresh_needed,
            },
            status=status.HTTP_200_OK,
        )


def _local_db_search(query, patients, doctors, mappings):
    """Conversational & database-aware fallback when Gemini quota is limited or offline."""
    q = query.strip().lower()
    tokens = [t for t in re.split(r"\W+", q) if len(t) >= 2]

    # 1. Greetings
    if re.fullmatch(r"(hi+|hello+|hey+|hlo+|hola|yo|sup|good\s*(morning|afternoon|evening)|how are you\??)", q):
        return {
            "mode": "bytes-ai",
            "summary": (
                f"Hi! I'm Bytes ai, your CarePortal assistant. You currently have {len(patients)} patients, "
                f"{len(doctors)} doctors, and {len(mappings)} care mappings in PostgreSQL. "
                "Ask me anything about your patients, doctors, symptoms, or how to use CarePortal."
            ),
            "follow_up_prompts": ["Show all records", "Unassigned patients", "Cardiology", "Check back pain"],
            "patients": [],
            "doctors": [],
            "mappings": [],
        }

    # 2. Polite acknowledgements
    if re.fullmatch(r"(thanks|thank you|thx|ok|okay|cool|nice|great|bye|goodbye)!*", q):
        return {
            "mode": "bytes-ai",
            "summary": "You're welcome! Let me know anytime you want to search records, match symptoms, or assign a doctor.",
            "follow_up_prompts": ["Show all records", "Unassigned patients"],
            "patients": [],
            "doctors": [],
            "mappings": [],
        }

    # 3. Platform & help questions
    if any(
        phrase in q
        for phrase in ["what can you do", "what you can do", "what is this", "what is careportal", "help", "who are you", "how to use"]
    ):
        return {
            "mode": "bytes-ai",
            "summary": (
                f"CarePortal is a clinical management platform for managing patient records, {len(doctors)} doctors across 10 cities, "
                "and patient-doctor care mappings. You can search by disease or city, export CSVs, print summaries, and use Triage for 1-click specialist assignment."
            ),
            "follow_up_prompts": ["Show all records", "Unassigned patients", "Bangalore doctors"],
            "patients": [],
            "doctors": [],
            "mappings": [],
        }

    # 4. Specialty / disease / symptom matching
    matched_specialties = []
    for specialty, keywords in SPECIALTY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in q)
        if score > 0:
            matched_specialties.append((score, specialty))
    matched_specialties.sort(reverse=True)
    spec_names = [s for _, s in matched_specialties[:2]]

    if any(w in q for w in ["all", "everything", "overview", "unassigned", "summary", "show"]):
        matched_patients = patients[:6] if "unassigned" not in q else [
            p for p in patients if p.doctor_mappings.count() == 0
        ][:6]
        matched_doctors = doctors[:6]
        matched_mappings = mappings[:6]
    else:
        matched_patients = [
            p for p in patients
            if any(
                tok in f"{p.name} {p.gender} {p.phone} {p.medical_history} {p.address}".lower()
                for tok in tokens
            )
        ]
        matched_doctors = [
            d for d in doctors
            if (
                any(
                    tok in f"{d.name} {d.specialization} {d.hospital} {d.location} {d.city} {d.email}".lower()
                    for tok in tokens
                )
                or any(spec.lower() in d.specialization.lower() for spec in spec_names)
            )
        ]
        matched_mappings = [
            m for m in mappings
            if any(
                tok in f"{m.patient.name} {m.doctor.name} {m.doctor.specialization} {m.notes}".lower()
                for tok in tokens
            )
        ]

    if spec_names and matched_doctors:
        summary = (
            f"For '{query}', the recommended specialties are {', '.join(spec_names)}. "
            f"Found {len(matched_doctors)} matching specialists in your roster."
        )
    elif matched_patients or matched_doctors or matched_mappings:
        summary = (
            f"Found {len(matched_patients)} matching patients, {len(matched_doctors)} doctors, "
            f"and {len(matched_mappings)} care mappings across your database."
        )
    else:
        summary = (
            f"I didn't find specific records matching '{query}', but you have {len(patients)} patients "
            f"and {len(doctors)} doctors in CarePortal. Try searching a city (e.g. Bangalore), a symptom (e.g. back pain), or 'Show all records'."
        )

    return {
        "mode": "bytes-ai",
        "summary": summary,
        "follow_up_prompts": ["Show all records", "Unassigned patients", "Bangalore doctors"],
        "patients": PatientSerializer(matched_patients[:8], many=True).data,
        "doctors": DoctorSerializer(matched_doctors[:8], many=True).data,
        "mappings": PatientDoctorMappingSerializer(matched_mappings[:8], many=True).data,
    }


class AISearchView(APIView):
    """POST /api/ai/search/ - Whatbytes AI database-wide search & summary."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        query = (request.data.get("query") or "").strip()
        if len(query) < 2:
            return Response(
                {"error": True, "message": "Please enter a search query (at least 2 characters)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        patients = list(Patient.objects.filter(created_by=request.user))
        doctors = list(Doctor.objects.all())
        mappings = list(
            PatientDoctorMapping.objects.select_related("patient", "doctor").filter(
                patient__created_by=request.user
            )
        )

        api_key = getattr(settings, "GEMINI_API_KEY", "")
        if api_key:
            try:
                db_snapshot = {
                    "patients": [
                        {"id": p.id, "name": p.name, "age": p.age, "gender": p.gender, "history": p.medical_history}
                        for p in patients[:40]
                    ],
                    "doctors": [
                        {"id": d.id, "name": d.name, "specialization": d.specialization, "exp": d.experience_years}
                        for d in doctors[:40]
                    ],
                    "mappings": [
                        {"id": m.id, "patient": m.patient.name, "doctor": m.doctor.name, "notes": m.notes}
                        for m in mappings[:40]
                    ],
                }
                prompt = (
                    "You are Whatbytes, an intelligent, helpful Gemini 3.8 Flash assistant inside CarePortal "
                    "(a healthcare management app for patients, doctors, and patient-doctor mappings). "
                    "Think carefully and answer ANY user question—whether it is a general question, medical/clinical question, "
                    "or a query about their live clinic database. When the clinic database is relevant, use the live snapshot below "
                    "and include matching IDs. If the user asks a general question unrelated to specific records, answer it clearly "
                    "and leave the ID arrays empty. "
                    "Return ONLY valid JSON with keys: "
                    "'summary' (clear, thoughtful answer), "
                    "'patient_ids' (array of relevant patient IDs, empty if none), "
                    "'doctor_ids' (array of relevant doctor IDs, empty if none), "
                    "'mapping_ids' (array of relevant mapping IDs, empty if none), and "
                    "'follow_up_prompts' (array of 2-3 helpful next questions).\n\n"
                    f"Database Snapshot: {json.dumps(db_snapshot)}\n"
                    f"User Question: {query}"
                )
                parsed = _call_gemini_json(api_key, prompt)
                p_ids = set(parsed.get("patient_ids", []))
                d_ids = set(parsed.get("doctor_ids", []))
                m_ids = set(parsed.get("mapping_ids", []))
                return Response(
                    {
                        "mode": "gemini-3.8-flash",
                        "summary": parsed.get("summary", ""),
                        "follow_up_prompts": parsed.get("follow_up_prompts", []),
                        "patients": PatientSerializer([p for p in patients if p.id in p_ids], many=True).data,
                        "doctors": DoctorSerializer([d for d in doctors if d.id in d_ids], many=True).data,
                        "mappings": PatientDoctorMappingSerializer(
                            [m for m in mappings if m.id in m_ids], many=True
                        ).data,
                    },
                    status=status.HTTP_200_OK,
                )
            except (urllib.error.URLError, KeyError, ValueError, TimeoutError):
                pass

        return Response(_local_db_search(query, patients, doctors, mappings), status=status.HTTP_200_OK)

