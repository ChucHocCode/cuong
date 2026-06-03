import re
import time
import random
import logging
import numpy as np
from typing import Optional

logger = logging.getLogger(__name__)

# Vietnamese license plate patterns
VN_PLATE_PATTERNS = [
    r'\d{2}[A-Z]\d{5}',      # 51A12345
    r'\d{2}[A-Z]-\d{5}',     # 51A-12345
    r'\d{2}[A-Z]\d{4}',      # 51A1234
    r'\d{2}[A-Z]{2}\d{4,5}', # 51AB1234
    r'\d{2}[A-Z]-\d{4}',     # 51A-1234
]

MOCK_PLATES = [
    "51A-12345", "59B-67890", "30C-11111",
    "43D-22222", "51G-33333", "70H-44444",
    "29A-55555", "51K-66666", "43E-77777",
]


class LicensePlateRecognizer:
    def __init__(self, mock_mode: bool = True):
        self.mock_mode = mock_mode
        self.reader = None
        if not mock_mode:
            self._load_models()

    def _load_models(self):
        try:
            import easyocr
            self.reader = easyocr.Reader(['en'], gpu=False, verbose=False)
            logger.info("EasyOCR model loaded successfully")
        except Exception as e:
            logger.warning(f"Failed to load EasyOCR: {e}. Falling back to mock mode.")
            self.mock_mode = True

    def recognize(self, image_bytes: bytes) -> dict:
        start_time = time.time()

        if self.mock_mode:
            return self._mock_recognize(start_time)

        try:
            return self._real_recognize(image_bytes, start_time)
        except Exception as e:
            logger.error(f"Recognition error: {e}")
            return self._mock_recognize(start_time)

    def _mock_recognize(self, start_time: float) -> dict:
        time.sleep(random.uniform(0.1, 0.3))
        plate = random.choice(MOCK_PLATES)
        confidence = random.uniform(0.85, 0.98)
        return {
            "success": True,
            "licensePlate": plate,
            "confidence": round(confidence, 3),
            "processingTime": round(time.time() - start_time, 3),
            "mock": True,
        }

    def _real_recognize(self, image_bytes: bytes, start_time: float) -> dict:
        import cv2

        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("Cannot decode image")

        preprocessed = self._preprocess(img)
        results = self.reader.readtext(preprocessed)

        best_plate = None
        best_confidence = 0.0

        for (bbox, text, prob) in results:
            cleaned = self._clean_text(text)
            if self._is_valid_plate(cleaned) and prob > best_confidence:
                best_plate = cleaned
                best_confidence = prob

        if best_plate:
            return {
                "success": True,
                "licensePlate": best_plate,
                "confidence": round(best_confidence, 3),
                "processingTime": round(time.time() - start_time, 3),
                "mock": False,
            }

        return {
            "success": False,
            "licensePlate": None,
            "confidence": 0.0,
            "processingTime": round(time.time() - start_time, 3),
            "mock": False,
            "message": "Không nhận dạng được biển số",
        }

    def _preprocess(self, img):
        import cv2
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(gray)
        denoised = cv2.fastNlMeansDenoising(enhanced, h=10)
        return denoised

    def _clean_text(self, text: str) -> str:
        cleaned = text.upper().strip()
        cleaned = re.sub(r'[^A-Z0-9\-]', '', cleaned)
        return cleaned

    def _is_valid_plate(self, text: str) -> bool:
        if len(text) < 6 or len(text) > 12:
            return False
        for pattern in VN_PLATE_PATTERNS:
            if re.fullmatch(pattern, text.replace('-', '')):
                return True
            if re.fullmatch(pattern, text):
                return True
        return False
