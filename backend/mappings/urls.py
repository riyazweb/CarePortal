from django.urls import path

from .views import MappingDetailOrPatientDoctorsView, MappingListCreateView

urlpatterns = [
    path("", MappingListCreateView.as_view(), name="mapping-list-create"),
    path("<int:pk>/", MappingDetailOrPatientDoctorsView.as_view(), name="mapping-detail-or-patient"),
]
