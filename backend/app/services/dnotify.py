import asyncio
import json
import logging
from typing import Literal

from dnotifier import DNotifier
from httpx import RequestError

from ..config import (
    DNOTIFIER_APP_ID,
    DNOTIFIER_MODEL,
    DNOTIFIER_PROVIDER,
    DNOTIFY_API_KEY,
)

logger = logging.getLogger(__name__)
SERVICE_ID = "crop-doctor-service"
Lighting = Literal["dim", "bright", "balanced"]
TIPS = {
    "en": {
        "light": "Use even daylight and avoid glare or deep shadow.",
        "frame": "Fill the frame with one affected leaf, stem, or fruit.",
        "focus": "Hold the phone still and make sure the affected area is sharp.",
    },
    "ur": {
        "light": "یکساں دن کی روشنی میں تصویر لیں اور چمک یا گہرے سائے سے بچیں۔",
        "frame": "ایک متاثرہ پتا، تنا یا پھل پورے فریم میں رکھیں۔",
        "focus": "موبائل ساکن رکھیں اور متاثرہ حصہ صاف دکھائی دینے دیں۔",
    },
    "hi": {
        "light": "समान दिन की रोशनी में फ़ोटो लें और तेज़ चमक या गहरी छाया से बचें।",
        "frame": "एक प्रभावित पत्ती, तने या फल को पूरे फ़्रेम में रखें।",
        "focus": "फ़ोन स्थिर रखें और प्रभावित हिस्से को साफ़ दिखाएँ।",
    },
}


async def order_tips(lighting: Lighting) -> list[str] | None:
    if not DNOTIFIER_APP_ID or not DNOTIFY_API_KEY:
        return None
    client = DNotifier(
        app_id=DNOTIFIER_APP_ID,
        secret=DNOTIFY_API_KEY,
        user_id=SERVICE_ID,
        transport="http",
        logs=False,
    )
    try:
        async with asyncio.timeout(12):
            await client.connect()
            if not client.ai_enabled or not (client.current_model or (DNOTIFIER_PROVIDER and DNOTIFIER_MODEL)):
                logger.info("DNotifier AI is unavailable or has no default model")
                return None
            packet = await client.send_ai(
                sender_id=SERVICE_ID,
                message={"text": (
                    "Rank these crop photo tips: light (even daylight), frame (one affected area), "
                    "focus (sharp image). The server measured lighting as "
                    f"{lighting}. Reply with a JSON array containing light, frame, and focus "
                    "exactly once each, highest priority first. No other text."
                )},
                provider=DNOTIFIER_PROVIDER or None,
                model=DNOTIFIER_MODEL or None,
                save_history=False,
            )
        text = packet["data"]["message"].strip()
        if text.startswith("```") and text.endswith("```"):
            text = text.partition("\n")[2].removesuffix("```").strip()
        keys = json.loads(text)
        if (
            isinstance(keys, list)
            and len(keys) == 3
            and all(isinstance(key, str) for key in keys)
            and set(keys) == {"light", "frame", "focus"}
        ):
            return keys
    except (TimeoutError, RequestError, RuntimeError, ValueError, KeyError, TypeError, AttributeError) as error:
        logger.warning("DNotifier guidance unavailable (%s)", type(error).__name__)
    finally:
        await client.disconnect()
    return None


async def photo_tips(lighting: Lighting, language: str) -> list[str]:
    ranking = await order_tips(lighting)
    if ranking is None:
        ranking = ["frame", "focus", "light"] if lighting == "balanced" else ["light", "frame", "focus"]
    return [TIPS[language][key] for key in ranking]
