from importlib import import_module
from io import BytesIO
from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.schemas import Diagnosis

routes = import_module("app.routes.diagnose")


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setattr(routes, "ANTHROPIC_API_KEY", "test")
    routes.requests.clear()
    with TestClient(app) as test_client:
        yield test_client


def photo() -> bytes:
    with BytesIO() as output:
        Image.new("RGB", (1200, 600), color="green").save(output, format="PNG")
        return output.getvalue()


def request_photo(client, data=None, content_type="image/png", language="en"):
    return client.post(
        "/api/diagnose",
        files={"image": ("crop.png", photo() if data is None else data, content_type)},
        data={"language": language},
    )


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


@pytest.mark.parametrize(
    ("data", "content_type", "language"),
    [
        (b"not an image", "image/png", "en"),
        (b"", "image/png", "en"),
        (None, "image/jpeg", "en"),
        (None, "image/png", "unknown"),
        (b"x" * (10 * 1024 * 1024 + 1), "image/png", "en"),
    ],
)
def test_rejects_invalid_photo(client, data, content_type, language):
    response = request_photo(client, data, content_type, language)
    assert response.status_code == 400
    assert response.json()["error"] == "bad_file"


@pytest.mark.parametrize("unclear", [False, True])
def test_returns_valid_diagnosis(client, monkeypatch, unclear):
    expected = Diagnosis(
        is_plant_photo=not unclear,
        crop="" if unclear else "Tomato",
        likely_problem="" if unclear else "Possible leaf spot",
        confidence="low" if unclear else "medium",
        what_i_see=[] if unclear else ["Brown spots."],
        other_possibilities=[],
        low_cost_actions=[],
        prevention=[],
        see_expert_if=[],
        retake_tips=["Try another photo in daylight."] if unclear else [],
        spoken_summary="",
    )
    provider = AsyncMock(return_value=expected)
    monkeypatch.setattr(routes, "diagnose_photo", provider)

    response = request_photo(client, language="ur")

    assert response.status_code == 200
    assert response.json() == expected.model_dump()
    image_bytes, language, note = provider.await_args.args
    assert language == "ur"
    assert note == ""
    with Image.open(BytesIO(image_bytes)) as image:
        assert image.format == "JPEG"
        assert image.size == (1024, 512)


def test_reports_provider_error(client, monkeypatch):
    monkeypatch.setattr(routes, "diagnose_photo", AsyncMock(side_effect=RuntimeError))
    response = request_photo(client)
    assert response.status_code == 502
    assert response.json()["error"] == "ai_error"


def test_no_vision_returns_guidance_without_claiming_diagnosis(client, monkeypatch):
    monkeypatch.setattr(routes, "ANTHROPIC_API_KEY", "")
    monkeypatch.setattr(routes, "predict", lambda *_: None)
    provider = AsyncMock(return_value=["Use daylight."])
    monkeypatch.setattr(routes, "photo_tips", provider)
    response = request_photo(client)
    assert response.status_code == 503
    assert response.json()["error"] == "vision_unavailable"
    assert response.json()["tips"] == ["Use daylight."]
    provider.assert_awaited_once_with("balanced", "en")