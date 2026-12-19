from django.conf import settings
from django.contrib import admin
from django.db import connection
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from doctors.models import Doctor
from mappings.models import PatientDoctorMapping
from patients.models import Patient
from .ai_views import AICareAgentView, AIClinicalAssistantView, AISearchView


class HealthCheckView(APIView):
    """GET /api/health/ - Live server, database, and record count check."""

    permission_classes = [AllowAny]

    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response(
            {
                "status": "ok",
                "database_engine": settings.DATABASES["default"]["ENGINE"],
                "counts": {
                    "patients": Patient.objects.count(),
                    "doctors": Doctor.objects.count(),
                    "mappings": PatientDoctorMapping.objects.count(),
                },
            }
        )


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", HealthCheckView.as_view(), name="api-health"),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path("api/auth/", include("users.urls")),
    path("api/patients/", include("patients.urls")),
    path("api/doctors/", include("doctors.urls")),
    path("api/mappings/", include("mappings.urls")),
    path("api/ai/recommend/", AIClinicalAssistantView.as_view(), name="ai-recommend"),
    path("api/ai/agent/", AICareAgentView.as_view(), name="ai-agent"),
    path("api/ai/search/", AISearchView.as_view(), name="ai-search"),
]
