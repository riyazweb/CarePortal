from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from patients.models import Patient
from .models import PatientDoctorMapping
from .serializers import PatientDoctorMappingSerializer


class MappingListCreateView(APIView):
    """
    GET /api/mappings/  - Retrieve all patient-doctor mappings for the user's patients.
    POST /api/mappings/ - Assign a doctor to a patient.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        mappings = (
            PatientDoctorMapping.objects.select_related("patient", "doctor")
            .filter(patient__created_by=request.user)
        )
        serializer = PatientDoctorMappingSerializer(mappings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = PatientDoctorMappingSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        mapping = serializer.save(assigned_by=request.user)
        return Response(
            PatientDoctorMappingSerializer(mapping).data,
            status=status.HTTP_201_CREATED,
        )


class MappingDetailOrPatientDoctorsView(APIView):
    """
    GET /api/mappings/<patient_id>/ - Get all doctors assigned to a specific patient.
    DELETE /api/mappings/<id>/      - Remove a doctor from a patient by mapping ID.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk, created_by=request.user)
        mappings = (
            PatientDoctorMapping.objects.select_related("patient", "doctor")
            .filter(patient=patient)
        )
        serializer = PatientDoctorMappingSerializer(mappings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        mapping = get_object_or_404(
            PatientDoctorMapping,
            pk=pk,
            patient__created_by=request.user,
        )
        mapping.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
