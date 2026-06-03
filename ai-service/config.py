import os
from dotenv import load_dotenv

load_dotenv()

MODEL_PATH = os.getenv("MODEL_PATH", "./models/license_plate_detector.pt")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", 10485760))  # 10MB
MOCK_MODE = os.getenv("MOCK_MODE", "true").lower() == "true"
PORT = int(os.getenv("PORT", 5000))
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "bmp", "webp"}
