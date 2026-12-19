from rest_framework import serializers

from .models import Doctor


class DoctorSerializer(serializers.ModelSerializer):
    """Serializer for Doctor CRUD operations with validation."""

    assigned_patients_count = serializers.IntegerField(
        source="patient_mappings.count",
        read_only=True,
    )

    class Meta:
        model = Doctor
        fields = [
            "id",
            "name",
            "specialization",
            "email",
            "phone",
            "experience_years",
            "location",
            "hospital",
            "city",
            "fees",
            "bio",
            "created_by",
            "assigned_patients_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_by", "assigned_patients_count", "created_at", "updated_at"]

    def validate_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Doctor name must be at least 2 characters long.")
        return cleaned

    def validate_specialization(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Specialization is required.")
        return cleaned

    def validate_email(self, value):
        normalized = value.strip().lower()
        qs = Doctor.objects.filter(email__iexact=normalized)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A doctor with this email already exists.")
        return normalized

    def validate_experience_years(self, value):
        if value < 0 or value > 80:
            raise serializers.ValidationError("Experience years must be between 0 and 80.")
        return value
