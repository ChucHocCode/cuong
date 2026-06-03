import logging
from collections import deque
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import config
from services.lpr_service import LicensePlateRecognizer
from services.image_service import save_image, get_image_url

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Smart Parking - License Plate Recognition Service",
    description="AI service nhận diện biển số xe (LPR) cho hệ thống quản lý bãi xe thông minh",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:8080"],
    allow_methods=["*"],
    allow_headers=["*"],
)

Path(config.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
Path("./models").mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=config.UPLOAD_DIR), name="uploads")

recognizer = LicensePlateRecognizer(mock_mode=config.MOCK_MODE)
recognition_history = deque(maxlen=20)


class Base64Request(BaseModel):
    imageBase64: str


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "version": "1.0.0",
        "model": "mock" if config.MOCK_MODE else "easyocr",
        "timestamp": datetime.now().isoformat(),
    }


@app.post("/api/lpr/recognize")
async def recognize_plate(file: UploadFile = File(...)):
    if file.content_type not in {"image/jpeg", "image/png", "image/bmp", "image/webp"}:
        raise HTTPException(status_code=400, detail="Định dạng file không được hỗ trợ")

    content = await file.read()
    if len(content) > config.MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File quá lớn (tối đa 10MB)")

    image_path = save_image(content, prefix="entry")
    result = recognizer.recognize(content)
    result["imageUrl"] = get_image_url(image_path)
    result["imagePath"] = image_path
    result["timestamp"] = datetime.now().isoformat()

    recognition_history.appendleft(result)
    return JSONResponse(content=result)


@app.post("/api/lpr/recognize-base64")
async def recognize_plate_base64(request: Base64Request):
    import base64
    try:
        image_bytes = base64.b64decode(request.imageBase64)
    except Exception:
        raise HTTPException(status_code=400, detail="Dữ liệu base64 không hợp lệ")

    if len(image_bytes) > config.MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Ảnh quá lớn (tối đa 10MB)")

    image_path = save_image(image_bytes, prefix="b64")
    result = recognizer.recognize(image_bytes)
    result["imageUrl"] = get_image_url(image_path)
    result["imagePath"] = image_path
    result["timestamp"] = datetime.now().isoformat()

    recognition_history.appendleft(result)
    return JSONResponse(content=result)


@app.get("/api/lpr/history")
def get_history():
    return {"count": len(recognition_history), "records": list(recognition_history)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=config.PORT, reload=True)
