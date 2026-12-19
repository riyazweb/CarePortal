from django.db.models import Q
from rest_framework import generics, permissions
from rest_framework.permissions import IsAuthenticated

from healthcare.pagination import StandardResultsPagination
from .models import Doctor
from .serializers import DoctorSerializer


class IsCreatorOrReadOnly(permissions.BasePermission):
    """Allow all authenticated users to read doctors, but only creators to edit or delete."""

    message = "You can only edit or delete doctors you created."

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.created_by == request.user


class DoctorListCreateView(generics.ListCreateAPIView):
    """
    GET /api/doctors/  - List all doctors with optional search/city/specialization/sort.
    POST /api/doctors/ - Add a new doctor (authenticated users only).
    """

    serializer_class = DoctorSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_queryset(self):
        queryset = Doctor.objects.all()
        search = self.request.query_params.get("search", "").strip()
        specialization = self.request.query_params.get("specialization", "").strip()
        city = self.request.query_params.get("city", "").strip()
        ordering = self.request.query_params.get("ordering", "-created_at").strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(specialization__icontains=search)
                | Q(hospital__icontains=search)
                | Q(location__icontains=search)
                | Q(city__icontains=search)
                | Q(email__icontains=search)
            )
        if specialization and specialization.lower() != "all":
            queryset = queryset.filter(specialization__iexact=specialization)
        if city and city.lower() != "all":
            queryset = queryset.filter(city__iexact=city)

        allowed_orderings = {
            "name",
            "-name",
            "experience_years",
            "-experience_years",
            "fees",
            "-fees",
            "created_at",
            "-created_at",
        }
        if ordering in allowed_orderings:
            queryset = queryset.order_by(ordering)

        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DoctorDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PUT/PATCH/DELETE /api/doctors/<id>/ (edit/delete restricted to creator)."""

    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer
    permission_classes = [IsAuthenticated, IsCreatorOrReadOnly]
