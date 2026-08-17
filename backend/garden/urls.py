"""URL configuration for the Garden app."""

from django.urls import path
from .views import DiseaseScanView, PlantDetailView, PlantListView

urlpatterns = [
    path("plants/", PlantListView.as_view(), name="plant-list"),
    path("plants/<int:pk>/", PlantDetailView.as_view(), name="plant-detail"),
    path("disease-scan/", DiseaseScanView.as_view(), name="disease-scan"),
]
