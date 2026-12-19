from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from healthcare.pagination import StandardResultsPagination
from .models import Patient
from .serializers import PatientSerializer


class PatientListCreateView(generics.ListCreateAPIView):
    """
    GET /api/patients/  - List all patients created by the authenticated user.
    POST /api/patients/ - Create a new patient owned by the authenticated user.
    """

    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_queryset(self):
        queryset = Patient.objects.filter(created_by=self.request.user)
        search = self.request.query_params.get("search", "").strip()
        gender = self.request.query_params.get("gender", "").strip()
        ordering = self.request.query_params.get("ordering", "-created_at").strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(phone__icontains=search)
                | Q(email__icontains=search)
                | Q(medical_history__icontains=search)
            )
        if gender and gender.lower() != "all":
            queryset = queryset.filter(gender__iexact=gender)

        allowed_orderings = {"name", "-name", "age", "-age", "created_at", "-created_at"}
        if ordering in allowed_orderings:
            queryset = queryset.order_by(ordering)

        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class PatientDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET/PUT/PATCH/DELETE /api/patients/<id>/
    Restricted to patients created by the authenticated user.
    """

    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Patient.objects.filter(created_by=self.request.user)
