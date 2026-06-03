import os
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from config import UPLOAD_DIR


def save_image(image_bytes: bytes, prefix: str = "img") -> str:
    Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{prefix}_{timestamp}_{uuid.uuid4().hex[:8]}.jpg"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(image_bytes)
    return filepath


def get_image_url(file_path: str) -> str:
    filename = os.path.basename(file_path)
    return f"/uploads/{filename}"


def cleanup_old_images(days: int = 30) -> int:
    cutoff = datetime.now() - timedelta(days=days)
    count = 0
    upload_path = Path(UPLOAD_DIR)
    if not upload_path.exists():
        return 0
    for file in upload_path.iterdir():
        if file.is_file():
            modified = datetime.fromtimestamp(file.stat().st_mtime)
            if modified < cutoff:
                file.unlink()
                count += 1
    return count
