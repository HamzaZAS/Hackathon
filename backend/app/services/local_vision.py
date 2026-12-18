import array
import json
import logging
import os
import shutil
import subprocess
import sys
from io import BytesIO
from pathlib import Path
from threading import BoundedSemaphore

from PIL import Image, ImageFilter, ImageOps, ImageStat

from ..schemas import Diagnosis
from .dnotify import TIPS

logger = logging.getLogger(__name__)
VISION = Path(__file__).resolve().parents[2] / "vision"
MODEL = VISION / "model" / "model.onnx"
LABELS = VISION / "model" / "config.json"
SLOTS = BoundedSemaphore(2)
CROP_RANGES = (
    (3, "Apple"), (4, "Blueberry"), (6, "Cherry"), (10, "Corn (maize)"),
    (14, "Grape"), (15, "Orange"), (17, "Peach"), (19, "Bell pepper"),
    (22, "Potato"), (23, "Raspberry"), (24, "Soybean"), (25, "Squash"),
    (27, "Strawberry"), (37, "Tomato"),
)
COPY = {
    "en": (
        "The local leaf model found a possible match among its supported crops. This is a preliminary assessment.",
        "Photograph other affected leaves in daylight and check whether the same pattern appears.",
        "Contact a local agriculture officer if signs spread or plants wilt.",
    ),
    "ur": (
        "مقامی ماڈل کو اپنی معاون فصلوں میں ایک ممکنہ مماثلت ملی۔ یہ ابتدائی اندازہ ہے۔",
        "دن کی روشنی میں دوسرے متاثرہ پتوں کی تصویر لیں اور ایسا ہی نشان تلاش کریں۔",
        "اگر نشان پھیلیں یا پودے مرجھائیں تو مقامی زرعی افسر سے رابطہ کریں۔",
    ),
    "hi": (
        "स्थानीय पत्ती मॉडल को समर्थित फसलों में एक संभावित मेल मिला। यह शुरुआती आकलन है।",
        "दिन की रोशनी में दूसरी प्रभावित पत्तियों की फ़ोटो लें और देखें कि वही निशान हैं या नहीं।",
        "निशान फैलने या पौधे मुरझाने पर स्थानीय कृषि अधिकारी से संपर्क करें।",
    ),
}


def uncertain(language: str) -> Diagnosis:
    return Diagnosis(
        is_plant_photo=False, crop="", likely_problem="", confidence="low",
        what_i_see=[], other_possibilities=[], low_cost_actions=[], prevention=[],
        see_expert_if=[], retake_tips=list(TIPS[language].values()), spoken_summary="",
    )


def predict(image: bytes, language: str) -> Diagnosis | None:
    node = shutil.which("node")
    if not node or not MODEL.is_file() or not LABELS.is_file():
        return None

    with Image.open(BytesIO(image)) as source:
        short = min(source.size)
        if short < 64 or max(source.size) > 5 * short:
            return uncertain(language)
        scale = 256 / short
        resized = source.resize(tuple(round(value * scale) for value in source.size), Image.Resampling.BILINEAR)
        left, top = (resized.width - 224) // 2, (resized.height - 224) // 2
        crop = resized.crop((left, top, left + 224, top + 224)).convert("RGB")
    gray = ImageOps.grayscale(crop)
    # Ignore the crop border because the edge filter would otherwise score a blank image.
    edge_energy = ImageStat.Stat(gray.filter(ImageFilter.FIND_EDGES).crop((8, 8, 216, 216))).mean[0]
    if ImageStat.Stat(gray).stddev[0] < 8 or edge_energy < 3:
        return uncertain(language)

    tensor = array.array("f")
    for channel in crop.split():
        tensor.extend(value / 127.5 - 1 for value in channel.tobytes())
    if sys.byteorder != "little":
        tensor.byteswap()
    if not SLOTS.acquire(blocking=False):
        return None
    try:
        answer = subprocess.run(
            [node, str(VISION / "infer.mjs"), str(MODEL)],
            input=tensor.tobytes(),
            capture_output=True,
            check=True,
            timeout=9,
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
        )
        (index, score), (_, second) = json.loads(answer.stdout)
        if score < 0.85 or score - second < 0.30:
            return uncertain(language)
        label = json.loads(LABELS.read_text(encoding="utf-8"))["id2label"][str(index)]
        crop_name = next(name for upper, name in CROP_RANGES if index <= upper)
    except (OSError, ValueError, KeyError, StopIteration, subprocess.SubprocessError) as error:
        logger.warning("Local crop model unavailable (%s)", type(error).__name__)
        return None
    finally:
        SLOTS.release()

    explanation, action, expert = COPY[language]
    return Diagnosis(
        is_plant_photo=True, crop=crop_name, likely_problem=label, confidence="medium",
        what_i_see=[explanation], other_possibilities=[], low_cost_actions=[action], prevention=[],
        see_expert_if=[expert], retake_tips=[], spoken_summary=f"{label}. {explanation} {action}",
    )
