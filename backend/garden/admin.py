from django import forms
from django.contrib import admin
from .models import PlantCategory, Plant, PlantCompanion, UserGarden, DiseaseScanLog


# ── Weather preference choices ────────────────────────────────────────────────

TEMP_CHOICES = [
    ("cool", "Cool"),
    ("warm", "Warm"),
    ("hot", "Hot"),
]

HUMID_CHOICES = [
    ("low", "Low"),
    ("medium", "Medium"),
    ("high", "High"),
]

RAIN_CHOICES = [
    ("light", "Light"),
    ("moderate", "Moderate"),
    ("heavy", "Heavy"),
]


# ── Custom PlantAdmin form ─────────────────────────────────────────────────────

class PlantAdminForm(forms.ModelForm):
    """
    Replaces the raw JSONField widgets for weather_preference and
    common_diseases with friendly, validated form controls.
    """

    # Weather preference – three individual dropdowns
    weather_temperature = forms.ChoiceField(
        choices=TEMP_CHOICES,
        label="Temperature preference",
        required=False,
    )
    weather_humidity = forms.ChoiceField(
        choices=HUMID_CHOICES,
        label="Humidity preference",
        required=False,
    )
    weather_rainfall = forms.ChoiceField(
        choices=RAIN_CHOICES,
        label="Rainfall preference",
        required=False,
    )

    # Common diseases – comma-separated text
    common_diseases_text = forms.CharField(
        label="Common diseases (comma-separated)",
        required=False,
        widget=forms.Textarea(attrs={"rows": 3}),
        help_text="Enter disease names separated by commas, e.g. Leaf spot, Blight, Root rot",
    )

    class Meta:
        model = Plant
        # Exclude the raw JSON fields – we replace them with the fields above
        exclude = ["weather_preference", "common_diseases"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        instance = kwargs.get("instance")
        if instance:
            # Pre-populate weather dropdowns from the stored JSON
            wp = instance.weather_preference or {}
            self.fields["weather_temperature"].initial = wp.get("temperature", "warm")
            self.fields["weather_humidity"].initial = wp.get("humidity", "medium")
            self.fields["weather_rainfall"].initial = wp.get("rainfall", "moderate")

            # Pre-populate diseases textarea
            diseases = instance.common_diseases or []
            self.fields["common_diseases_text"].initial = ", ".join(diseases)

    def save(self, commit=True):
        plant = super().save(commit=False)

        # Reconstruct the weather_preference JSON from the three dropdowns
        plant.weather_preference = {
            "temperature": self.cleaned_data.get("weather_temperature", "warm"),
            "humidity": self.cleaned_data.get("weather_humidity", "medium"),
            "rainfall": self.cleaned_data.get("weather_rainfall", "moderate"),
        }

        # Reconstruct common_diseases list from comma-separated text
        raw = self.cleaned_data.get("common_diseases_text", "")
        plant.common_diseases = [
            d.strip() for d in raw.split(",") if d.strip()
        ]

        if commit:
            plant.save()
            self._save_m2m()
        return plant


# ── Admin registrations ───────────────────────────────────────────────────────

@admin.register(PlantCategory)
class PlantCategoryAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


class PlantCompanionInline(admin.TabularInline):
    model = PlantCompanion
    fk_name = "primary_plant"
    extra = 1


@admin.register(Plant)
class PlantAdmin(admin.ModelAdmin):
    form = PlantAdminForm
    list_display = ("name", "category", "difficulty", "is_featured", "is_beginner")
    list_filter = ("category", "difficulty", "is_featured", "is_beginner")
    search_fields = ("name", "scientific_name")
    inlines = [PlantCompanionInline]

    # Group the custom fields visibly in the admin change form
    fieldsets = (
        (None, {
            "fields": (
                "name", "scientific_name", "category", "image_url", "description",
            ),
        }),
        ("Growing conditions", {
            "fields": (
                "water_requirement", "sunlight", "soil_type",
                "growth_duration", "best_season", "difficulty",
            ),
        }),
        ("Weather Preference", {
            "description": "Select the preferred climate conditions for this plant.",
            "fields": ("weather_temperature", "weather_humidity", "weather_rainfall"),
        }),
        ("Care & Tips", {
            "fields": (
                "care_instructions", "fertilizer_tips",
                "harvesting_tips", "prevention_tips",
            ),
        }),
        ("Diseases", {
            "fields": ("common_diseases_text",),
        }),
        ("Flags", {
            "fields": ("is_featured", "is_beginner", "is_low_maintenance"),
        }),
    )


@admin.register(UserGarden)
class UserGardenAdmin(admin.ModelAdmin):
    list_display = ("user", "plant", "added_at")
    list_filter = ("added_at",)
    search_fields = ("user__username", "plant__name")


@admin.register(DiseaseScanLog)
class DiseaseScanLogAdmin(admin.ModelAdmin):
    list_display = ("user", "scanned_at")
    list_filter = ("scanned_at",)
    search_fields = ("user__username", "ai_diagnosis")
