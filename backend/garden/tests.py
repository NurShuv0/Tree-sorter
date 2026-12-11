"""Tests for the public disease-scan endpoint (no database required)."""

import io
from unittest import mock

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from django.urls import reverse
from PIL import Image
from rest_framework.test import APIClient


def _jpeg_upload(name: str = "leaf.jpg") -> SimpleUploadedFile:
    buffer = io.BytesIO()
    Image.new("RGB", (32, 32), color=(40, 140, 60)).save(buffer, format="JPEG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/jpeg")


FAKE_PREDICTION = {
    "raw_label": "Tomato___Early_blight",
    "confidence": 91.234,
    "top5": [
        {"raw_label": "Tomato___Early_blight", "confidence": 91.234},
        {"raw_label": "Tomato___healthy", "confidence": 5.1},
    ],
}


class DiseaseScanStatusTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = reverse("disease-scan")

    @mock.patch("garden.views.warm_up_async")
    @mock.patch("garden.views.get_status", return_value={"status": "loading"})
    def test_status_is_public_and_starts_warm_up(self, _status, warm_up):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"success": True, "status": "loading"})
        warm_up.assert_called_once()


class DiseaseScanUploadTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = reverse("disease-scan")

    def test_missing_image_returns_400_for_guest(self):
        response = self.client.post(self.url, {}, format="multipart")
        self.assertEqual(response.status_code, 400)

    @mock.patch("garden.views.predict", return_value=FAKE_PREDICTION)
    def test_guest_can_scan_without_logging_in(self, predict):
        response = self.client.post(self.url, {"image": _jpeg_upload()}, format="multipart")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertTrue(body["success"])
        self.assertEqual(body["rawLabel"], "Tomato___Early_blight")
        self.assertEqual(body["confidence"], 91.23)
        self.assertEqual(len(body["top5"]), 2)
        predict.assert_called_once()

    @mock.patch("garden.views.predict", return_value=FAKE_PREDICTION)
    def test_stale_token_does_not_block_scan(self, _predict):
        self.client.credentials(HTTP_AUTHORIZATION="Bearer expired-or-invalid-token")
        response = self.client.post(self.url, {"image": _jpeg_upload()}, format="multipart")
        self.assertEqual(response.status_code, 200)

    def test_unsupported_content_type_returns_400(self):
        upload = SimpleUploadedFile("notes.txt", b"hello", content_type="text/plain")
        response = self.client.post(self.url, {"image": upload}, format="multipart")
        self.assertEqual(response.status_code, 400)

    @mock.patch("garden.disease_classifier.get_model")
    def test_corrupt_image_returns_400_without_loading_model(self, get_model):
        upload = SimpleUploadedFile("broken.jpg", b"definitely not a jpeg", content_type="image/jpeg")
        response = self.client.post(self.url, {"image": upload}, format="multipart")

        self.assertEqual(response.status_code, 400)
        self.assertIn("could not be read", response.json()["message"])
        get_model.assert_not_called()

    @mock.patch("garden.views.predict", side_effect=RuntimeError("Disease classifier failed to load: missing"))
    def test_model_load_failure_returns_503(self, _predict):
        response = self.client.post(self.url, {"image": _jpeg_upload()}, format="multipart")
        self.assertEqual(response.status_code, 503)
