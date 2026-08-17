"""
disease_classifier.py

Singleton wrapper for the EfficientNetB3 Keras plant-disease classifier
stored at public/efficientnet_b3_classifier.keras.

The model expects:
  - Input:  (1, 300, 300, 3)  — EfficientNetB3 native input size
  - Output: (1, 39)           — softmax probabilities for 39 PlantVillage classes

Class names are read from public/class_names.json at startup.
"""

import json
import os
import threading

import numpy as np

# ── Paths ─────────────────────────────────────────────────────────────────────

# This file lives at backend/garden/disease_classifier.py.
# The public/ directory is two levels up.
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_MODEL_PATH = os.path.join(_BASE_DIR, "public", "efficientnet_b3_classifier.keras")
_CLASS_NAMES_PATH = os.path.join(_BASE_DIR, "public", "class_names.json")

# ── Singleton state ───────────────────────────────────────────────────────────

_model = None
_class_names: list[str] = []
_lock = threading.Lock()
_load_error: str | None = None

# ── Input size ────────────────────────────────────────────────────────────────

INPUT_SIZE = 300  # EfficientNetB3 native resolution


# ── Loader ────────────────────────────────────────────────────────────────────

def _load_model():
    """Load model and class names once. Thread-safe."""
    global _model, _class_names, _load_error

    with _lock:
        if _model is not None or _load_error is not None:
            return

        try:
            import tensorflow as tf  # lazy import

            if not os.path.exists(_MODEL_PATH):
                _load_error = f"Model file not found: {_MODEL_PATH}"
                return

            if not os.path.exists(_CLASS_NAMES_PATH):
                _load_error = f"Class names file not found: {_CLASS_NAMES_PATH}"
                return

            with open(_CLASS_NAMES_PATH, "r", encoding="utf-8") as f:
                _class_names = json.load(f)

            _model = tf.keras.models.load_model(_MODEL_PATH)

        except Exception as exc:  # noqa: BLE001
            _load_error = str(exc)


def get_model():
    """Return (model, class_names) — loading lazily on first call."""
    _load_model()
    if _load_error:
        raise RuntimeError(f"Disease classifier failed to load: {_load_error}")
    return _model, _class_names


# ── Inference ─────────────────────────────────────────────────────────────────

def predict(image_bytes: bytes) -> dict:
    """
    Run inference on raw image bytes.

    Returns a dict with:
        raw_label   : str  — raw class name from class_names.json, e.g. "Tomato___Early_blight"
        confidence  : float — top-1 probability * 100  (0–100)
        top5        : list[dict] — top-5 predictions [{raw_label, confidence}]
    """
    import io

    import numpy as np
    import tensorflow as tf
    from PIL import Image

    model, class_names = get_model()

    # Decode and pre-process image
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((INPUT_SIZE, INPUT_SIZE), Image.BILINEAR)
    arr = np.array(img, dtype=np.float32)

    # EfficientNetB3 preprocessing: pixel values stay in [0, 255] —
    # the model's internal tf.keras.applications.efficientnet.preprocess_input
    # layer handles normalization. If the model was saved *without* that layer,
    # we apply it explicitly here.
    arr = tf.keras.applications.efficientnet.preprocess_input(arr)
    arr = np.expand_dims(arr, axis=0)  # (1, 300, 300, 3)

    # Forward pass
    preds = model.predict(arr, verbose=0)[0]  # shape (39,)

    # Top-5
    top_indices = np.argsort(preds)[::-1][:5]
    top5 = [
        {
            "raw_label": class_names[int(i)],
            "confidence": float(preds[i]) * 100,
        }
        for i in top_indices
    ]

    best_idx = int(top_indices[0])

    return {
        "raw_label": class_names[best_idx],
        "confidence": float(preds[best_idx]) * 100,
        "top5": top5,
    }
