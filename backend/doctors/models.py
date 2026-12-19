from django.conf import settings
from django.db import models


class Doctor(models.Model):
    """Doctor directory record manageable by authenticated users."""

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="doctors",
    )
    name = models.CharField(max_length=150)
    specialization = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=25, blank=True, default="")
    experience_years = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=200, blank=True, default="")
    hospital = models.CharField(max_length=200, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="Bangalore")
    fees = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    bio = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Dr. {self.name} - {self.specialization} ({self.city})"
