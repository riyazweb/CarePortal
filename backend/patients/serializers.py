from rest_framework import serializers

from .models import Patient


class PatientSerializer(serializers.ModelSerializer):
    """Serializer for Patient CRUD operations with field validation."""

    created_by_name = serializers.CharField(source="created_by.name", read_only=True)
    assigned_doctors_count = serializers.IntegerField(
        source="doctor_mappings.count",
        read_only=True,
    )

    class Meta:
        model = Patient
        fields = [
            "id",
            "name",
            "age",
            "gender",
            "phone",
            "email",
            "address",
            "medical_history",
            "created_by",
            "created_by_name",
            "assigned_doctors_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_by", "created_by_name", "assigned_doctors_count", "created_at", "updated_at"]

    def validate_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Patient name must be at least 2 characters long.")
        return cleaned

    def validate_age(self, value):
        if value < 0 or value > 130:
            raise serializers.ValidationError("Age must be between 0 and 130.")
        return value

    def validate_phone(self, value):
        cleaned = value.strip()
        if len(cleaned) < 7:
            raise serializers.ValidationError("Please provide a valid phone number.")
        return cleaned
