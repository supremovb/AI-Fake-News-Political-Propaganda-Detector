"""
OCR service – extracts text from uploaded screenshot images using Tesseract.
Falls back gracefully if Tesseract is not installed.
"""

import os
import io
import base64
from PIL import Image
from typing import Optional

# Try to import tesseract; it's optional
TESSERACT_AVAILABLE = False
TESSERACT_ERROR = "Tesseract OCR is not installed."
try:
    import pytesseract

    tesseract_cmd = os.getenv("TESSERACT_CMD")
    if tesseract_cmd:
        pytesseract.pytesseract.tesseract_cmd = tesseract_cmd

    # Verify the binary is actually present (Python package ≠ binary)
    pytesseract.get_tesseract_version()
    TESSERACT_AVAILABLE = True
except ImportError:
    TESSERACT_ERROR = "pytesseract package not installed."
except Exception:
    TESSERACT_ERROR = (
        "Tesseract binary not found. "
        "Download and install it from https://github.com/UB-Mannheim/tesseract/wiki "
        "then set TESSERACT_CMD in backend/.env to its path "
        '(e.g. C:\\Program Files\\Tesseract-OCR\\tesseract.exe).'
    )


def extract_text_from_image_bytes(image_bytes: bytes) -> dict:
    """Extract text from raw image bytes using OCR."""
    if not TESSERACT_AVAILABLE:
        return {
            "success": False,
            "text": "",
            "error": TESSERACT_ERROR,
            "word_count": 0,
        }

    try:
        image = Image.open(io.BytesIO(image_bytes))

        # Convert to RGB if needed (handles PNG with alpha, etc.)
        if image.mode not in ("RGB", "L"):
            image = image.convert("RGB")

        # OCR with Filipino + English language support
        try:
            text = pytesseract.image_to_string(image, lang="fil+eng", config="--psm 3")
        except Exception:
            # Fallback to English only if Filipino lang pack not installed
            text = pytesseract.image_to_string(image, lang="eng", config="--psm 3")

        text = text.strip()
        word_count = len(text.split()) if text else 0

        return {
            "success": True,
            "text": text,
            "error": None,
            "word_count": word_count,
        }
    except Exception as e:
        return {
            "success": False,
            "text": "",
            "error": f"OCR processing failed: {str(e)}",
            "word_count": 0,
        }


def extract_image_metadata(image_bytes: bytes) -> dict:
    """Extract basic image metadata for deepfake analysis."""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        exif_data = {}

        try:
            from PIL.ExifTags import TAGS
            exif = image.getexif()  # Public API (Pillow >= 6.0)
            if exif:
                for tag_id, value in exif.items():
                    tag = TAGS.get(tag_id, tag_id)
                    exif_data[str(tag)] = str(value)[:200]
        except Exception:
            pass

        return {
            "width": image.width,
            "height": image.height,
            "format": image.format or "Unknown",
            "mode": image.mode,
            "has_exif": bool(exif_data),
            "exif": exif_data,
        }
    except Exception as e:
        return {
            "width": 0,
            "height": 0,
            "format": "Unknown",
            "mode": "Unknown",
            "has_exif": False,
            "exif": {},
            "error": str(e),
        }
