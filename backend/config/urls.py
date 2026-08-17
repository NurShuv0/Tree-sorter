"""Root URL configuration for the Tree++ Django API."""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/garden/", include("garden.urls")),
]
