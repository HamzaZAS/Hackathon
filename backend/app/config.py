import os
import re
from io import StringIO
from pathlib import Path

from dotenv import load_dotenv

env_file = Path(__file__).resolve().parents[2] / ".env"
if env_file.is_file():
    # The hackathon dashboard credentials were pasted with human-readable labels.
    content = env_file.read_text(encoding="utf-8-sig")
    content = re.sub(r"(?im)^[ \t]*app[ \t]+id[ \t]*[:=][ \t]*", "DNOTIFIER_LEGACY_APP_ID=", content)
    content = re.sub(r"(?im)^[ \t]*app[ \t]+secret[ \t]*[:=][ \t]*", "DNOTIFIER_LEGACY_SECRET=", content)
    load_dotenv(stream=StringIO(content), interpolate=False)

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "").strip()
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL") or "claude-haiku-5-5"
DNOTIFIER_APP_ID = (os.getenv("DNOTIFIER_APP_ID") or os.getenv("DNOTIFIER_LEGACY_APP_ID") or "").strip()
DNOTIFY_API_KEY = (
    os.getenv("DNOTIFY_API_KEY") or os.getenv("DNOTIFIER_SECRET") or os.getenv("DNOTIFIER_LEGACY_SECRET") or ""
).strip()

DNOTIFIER_PROVIDER = os.getenv("DNOTIFIER_PROVIDER", "").strip()
DNOTIFIER_MODEL = os.getenv("DNOTIFIER_MODEL", "").strip()

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    *(
        value.strip().rstrip("/")
        for value in os.getenv("ALLOWED_ORIGIN", "").split(",")
        if value.strip()
    ),
]
