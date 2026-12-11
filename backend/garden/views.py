"""
REST API views for the Garden app.
Serves plant data directly from the MySQL database.
"""

import logging

from rest_framework import status
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .disease_classifier import get_status, predict, warm_up_async
from .disease_labels import get_label
from .models import Plant, PlantCompanion

logger = logging.getLogger(__name__)


class PlantListView(APIView):
    """
    GET /api/garden/plants/
    Public endpoint. Returns all plants from the database.
    """
    permission_classes = [AllowAny]

    def get(self, request: Request) -> Response:
        plants = Plant.objects.select_related("category").all()
        data = [_serialize_plant(p) for p in plants]
        return Response({"success": True, "plants": data})


class PlantDetailView(APIView):
    """
    GET /api/garden/plants/<pk>/
    Public endpoint. Returns a single plant with companion data.
    """
    permission_classes = [AllowAny]

    def get(self, request: Request, pk: int) -> Response:
        try:
            plant = Plant.objects.select_related("category").get(pk=pk)
        except Plant.DoesNotExist:
            return Response(
                {"success": False, "message": "Plant not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Companion plants
        good = list(
            PlantCompanion.objects.filter(
                primary_plant=plant, relationship_type="GOOD"
            ).values_list("companion_plant__name", flat=True)
        )
        bad = list(
            PlantCompanion.objects.filter(
                primary_plant=plant, relationship_type="BAD"
            ).values_list("companion_plant__name", flat=True)
        )

        data = _serialize_plant(plant)
        data["companionPlants"] = good
        data["avoidNearby"] = bad

        return Response({"success": True, "plant": data})


class DiseaseScanView(APIView):
    """
    GET  /api/garden/disease-scan/
    Public endpoint. Reports classifier status ('loading' | 'ready' | 'error')
    and starts loading the model in the background if it is not loaded yet.

    POST /api/garden/disease-scan/
    Public endpoint (no login required). Accepts a multipart image upload and
    returns an EfficientNetB3 disease classification result.

    Form field: image (file)
    """

    permission_classes = [AllowAny]
    # Public endpoint: ignore any Authorization header so a stale/expired
    # token in the browser can never turn a guest scan into a 401.
    authentication_classes: list = []
    parser_classes = [MultiPartParser]

    def get(self, request: Request) -> Response:
        warm_up_async()
        return Response({"success": True, **get_status()})

    def post(self, request: Request) -> Response:
        image_file = request.FILES.get("image")
        if not image_file:
            return Response(
                {"success": False, "message": "No image file provided. Send a multipart field named 'image'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        allowed_types = {"image/jpeg", "image/png", "image/webp"}
        if image_file.content_type not in allowed_types:
            return Response(
                {"success": False, "message": f"Unsupported image type '{image_file.content_type}'. Use JPEG, PNG, or WEBP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        max_size = 15 * 1024 * 1024  # 15 MB
        if image_file.size > max_size:
            return Response(
                {"success": False, "message": "Image too large. Maximum size is 15 MB."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            image_bytes = image_file.read()
            prediction = predict(image_bytes)
        except ValueError as exc:
            # Unreadable / corrupt image data.
            return Response(
                {"success": False, "message": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except RuntimeError as exc:
            return Response(
                {"success": False, "message": str(exc)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except Exception:  # noqa: BLE001
            logger.exception("Disease scan inference failed")
            return Response(
                {"success": False, "message": "The disease scan failed unexpectedly. Please try another photo."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        top1_label = get_label(prediction["raw_label"])
        top5 = [
            {
                "label": get_label(item["raw_label"]),
                "confidence": round(item["confidence"], 2),
            }
            for item in prediction["top5"]
        ]

        return Response({
            "success": True,
            "label": top1_label,
            "confidence": round(prediction["confidence"], 2),
            "rawLabel": prediction["raw_label"],
            "top5": top5,
        })


def _serialize_plant(plant: Plant) -> dict:
    return {
        "id": plant.id,
        "name": plant.name,
        "scientificName": plant.scientific_name,
        "image": plant.image_url,
        "description": plant.description,
        "category": plant.category.name if plant.category else "",
        "waterRequirement": plant.water_requirement,
        "sunlight": plant.sunlight,
        "soilType": plant.soil_type,
        "difficulty": plant.difficulty,
        "growthDuration": plant.growth_duration,
        "bestSeason": plant.best_season,
        "careInstructions": plant.care_instructions,
        "fertilizerTips": plant.fertilizer_tips,
        "harvestingTips": plant.harvesting_tips,
        "preventionTips": plant.prevention_tips,
        "isFeatured": plant.is_featured,
        "isBeginner": plant.is_beginner,
        "isLowMaintenance": plant.is_low_maintenance,
        "weatherPreference": plant.weather_preference,
        "commonDiseases": plant.common_diseases,
        # These require a separate query per plant — populated in detail view
        "companionPlants": [],
        "avoidNearby": [],
    }
