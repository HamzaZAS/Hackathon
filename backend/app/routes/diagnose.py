import logging
from collections import OrderedDict, deque
from collections.abc import AsyncIterator
from io import BytesIO
from time import monotonic

from anthropic import APIError, APITimeoutError
from fastapi import APIRouter, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from PIL import Image, ImageOps, ImageStat, UnidentifiedImageError
from pydantic import ValidationError
from starlette.datastructures import UploadFile
from starlette.formparsers import MultiPartException, MultiPartParser

from ..config import ANTHROPIC_API_KEY
from ..schemas import Diagnosis
from ..services.diagnosis import LANGUAGES, diagnose_photo
from ..services.dnotify import Lighting, photo_tips
from ..services.local_vision import predict

router = APIRouter()
logger = logging.getLogger(__name__)
MAX_IMAGE = 10 * 1024 * 1024
MAX_BODY = MAX_IMAGE + 32 * 1024
FORMATS = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}
WINDOW = 60
MAX_CLIENTS = 1024
requests: OrderedDict[str, deque[float]] = OrderedDict()


class InMemoryParser(MultiPartParser):
    spool_max_size = MAX_BODY + 1


async def bounded_stream(request: Request) -> AsyncIterator[bytes]:
    size = 0
    async for chunk in request.stream():
        size += len(chunk)
        if size > MAX_BODY:
            raise MultiPartException("Upload is too large")
        yield chunk


def error(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse({"error": code, "message": message}, status_code=status)


def normalize_image(data: bytes, content_type: str) -> bytes:
    with Image.open(BytesIO(data), formats=tuple(FORMATS.values())) as image:
        if image.format != FORMATS[content_type] or getattr(image, "n_frames", 1) != 1:
            raise ValueError("Unsupported image")
        if image.width * image.height > 32_000_000:
            raise ValueError("Too many pixels")
        image = ImageOps.exif_transpose(image)
        image.thumbnail((1024, 1024))
        with BytesIO() as output:
            image.convert("RGB").save(output, format="JPEG", quality=86)
            return output.getvalue()


def photo_lighting(data: bytes) -> Lighting:
    with Image.open(BytesIO(data)) as image:
        image.thumbnail((96, 96))
        median = ImageStat.Stat(ImageOps.grayscale(image)).median[0]
    if median < 58:
        return "dim"
    if median > 218:
        return "bright"
    return "balanced"


def rate_allowed(ip: str) -> bool:
    now = monotonic()
    while requests and now - next(iter(requests.values()))[-1] >= WINDOW:
        requests.popitem(last=False)
    recent = requests.get(ip)
    if recent is None:
        if len(requests) >= MAX_CLIENTS:
            return False
        recent = requests[ip] = deque()
    while recent and now - recent[0] >= WINDOW:
        recent.popleft()
    if len(recent) >= 8:
        return False
    recent.append(now)
    requests.move_to_end(ip)
    return True


@router.post("/api/diagnose", response_model=Diagnosis)
async def diagnose(request: Request) -> Diagnosis | JSONResponse:
    if not request.headers.get("content-type", "").lower().startswith("multipart/form-data"):
        return error(400, "bad_file", "Choose one JPG, PNG, or WebP photo.")
    parser = InMemoryParser(request.headers, bounded_stream(request), max_files=1, max_fields=2)
    try:
        form = await parser.parse()
    except (MultiPartException, ValueError):
        return error(400, "bad_file", "Choose one valid photo under 10 MB.")
    try:
        image = form.get("image")
        language = form.get("language")
        note = form.get("note", "")
        if not isinstance(language, str) or language not in LANGUAGES:
            return error(400, "bad_file", "Choose English, Urdu, or Hindi.")
        if not isinstance(note, str) or len(note) > 500:
            return error(400, "bad_file", "Keep the note under 500 characters.")
        if not isinstance(image, UploadFile) or image.content_type not in FORMATS:
            return error(400, "bad_file", "Choose a JPG, PNG, or WebP photo.")
        raw = await image.read(MAX_IMAGE + 1)
        if not raw or len(raw) > MAX_IMAGE:
            return error(400, "bad_file", "Choose a photo under 10 MB.")
        try:
            normalized = await run_in_threadpool(normalize_image, raw, image.content_type)
        except (UnidentifiedImageError, ValueError, OSError, Image.DecompressionBombError):
            return error(400, "bad_file", "This photo could not be opened. Try a different one.")
    finally:
        await form.close()

    ip = request.client.host if request.client else "unknown"
    if not rate_allowed(ip):
        return error(429, "rate_limited", "Wait a minute and try again.")
    try:
        if ANTHROPIC_API_KEY:
            return await diagnose_photo(normalized, language, note)
        local_result = await run_in_threadpool(predict, normalized, language)
        if local_result is not None and local_result.confidence != "low":
            return local_result
        lighting = await run_in_threadpool(photo_lighting, normalized)
        if local_result is not None:
            return local_result.model_copy(update={"retake_tips": await photo_tips(lighting, language)})
        return JSONResponse(
            {"error": "vision_unavailable", "message": "Photo diagnosis is currently unavailable.",
             "tips": await photo_tips(lighting, language)},
            status_code=503,
        )
    except APITimeoutError:
        return error(504, "timeout", "The crop check took too long. Try again.")
    except (APIError, ValidationError, RuntimeError) as exc:
        logger.warning("Diagnosis unavailable (%s)", type(exc).__name__)
        return error(502, "ai_error", "The crop check is temporarily unavailable.")
