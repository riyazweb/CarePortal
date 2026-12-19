from rest_framework import serializers

from doctors.serializers import DoctorSerializer
from patients.serializers import PatientSerializer
from .models import PatientDoctorMapping


class PatientDoctorMappingSerializer(serializers.ModelSerializer):
    """Serializer for assigning doctors to patients and reading expanded details."""

    patient_details = PatientSerializer(source="patient", read_only=True)
    doctor_details = DoctorSerializer(source="doctor", read_only=True)

    class Meta:
        model = PatientDoctorMapping
        fields = [
            "id",
            "patient",
            "doctor",
            "notes",
            "assigned_by",
            "assigned_at",
            "patient_details",
            "doctor_details",
        ]
        read_only_fields = ["id", "assigned_by", "assigned_at", "patient_details", "doctor_details"]

    def validate(self, attrs):
        request = self.context.get("request")
        patient = attrs.get("patient")
        doctor = attrs.get("doctor")

        if request and patient.created_by != request.user:
            raise serializers.ValidationError(
                {"patient": "You can only assign doctors to your own patients."}
            )

        if PatientDoctorMapping.objects.filter(patient=patient, doctor=doctor).exists():
            raise serializers.ValidationError(
                {"non_field_errors": ["This doctor is already assigned to the selected patient."]}
            )

        return attrs
