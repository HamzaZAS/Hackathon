import base64
import json
from pathlib import Path

from anthropic import AsyncAnthropic
from pydantic import ValidationError

from ..config import ANTHROPIC_API_KEY, CLAUDE_MODEL
from ..schemas import Diagnosis

PROMPT = (Path(__file__).parents[1] / "prompts" / "diagnose.md").read_text(encoding="utf-8")
LANGUAGES = {"en": "English", "ur": "Urdu", "hi": "Hindi"}

RETAKE_TIPS = {
    "en": ["Take a sharp photo of one affected part in daylight."],
    "ur": ["دن کی روشنی میں ایک متاثرہ حصے کی صاف تصویر لیں۔"],
    "hi": ["दिन की रोशनी में एक प्रभावित हिस्से की साफ़ फ़ोटो लें।"],
}


async def diagnose_photo(image: bytes, language: str, note: str) -> Diagnosis:
    if not ANTHROPIC_API_KEY:
        raise RuntimeError("Claude credentials are unavailable")
    image_data = base64.b64encode(image).decode("ascii")
    text = f"Output language: {LANGUAGES[language]}."
    if note:
        text += f" Optional observation from user: {note}"
    schema = json.dumps(Diagnosis.model_json_schema())
    async with AsyncAnthropic(api_key=ANTHROPIC_API_KEY, timeout=17.0, max_retries=0) as client:
        for attempt in range(2):
            message = await client.messages.create(
                model=CLAUDE_MODEL,
                max_tokens=1400,
                system=f"{PROMPT}\nResponse schema: {schema}",
                messages=[{
                    "role": "user",
                    "content": [
                        {"type": "image", "source": {
                            "type": "base64", "media_type": "image/jpeg", "data": image_data,
                        }},
                        {"type": "text", "text": text},
                    ],
                }],
            )
            output = "".join(block.text for block in message.content if block.type == "text")
            try:
                answer = Diagnosis.model_validate_json(output)
            except ValidationError:
                if attempt == 1:
                    raise
                text += " Your previous response was invalid. Output one JSON object only."
                continue
            if not answer.is_plant_photo or answer.confidence == "low" or answer.retake_tips:
                return Diagnosis(
                    is_plant_photo=answer.is_plant_photo,
                    crop="",
                    likely_problem="",
                    confidence="low",
                    what_i_see=[],
                    other_possibilities=[],
                    low_cost_actions=[],
                    prevention=[],
                    see_expert_if=[],
                    retake_tips=answer.retake_tips or RETAKE_TIPS[language],
                    spoken_summary="",
                )
            if answer.crop.strip() and answer.likely_problem.strip():
                return answer
            text += " A clear photo requires a crop and likely problem."
    raise RuntimeError("Claude did not return a complete assessment")
