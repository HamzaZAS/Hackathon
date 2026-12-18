import json
from io import BytesIO
from types import SimpleNamespace
from unittest.mock import Mock

from PIL import Image

from app.services import local_vision


def photo(texture: bool = False) -> bytes:
    image = Image.new("RGB", (224, 224), "green")
    if texture:
        for y in range(0, 224, 12):
            image.paste("gold", (0, y, 224, y + 6))
    with BytesIO() as buffer:
        image.save(buffer, "PNG")
        return buffer.getvalue()


def setup_classifier(monkeypatch, tmp_path, score):
    model = tmp_path / "model.onnx"
    model.touch()
    labels = tmp_path / "config.json"
    labels.write_text(json.dumps({"id2label": {"29": "Tomato with Early Blight"}}), encoding="utf-8")
    worker = Mock(return_value=SimpleNamespace(stdout=json.dumps([[29, score], [32, 0.05]])))
    monkeypatch.setattr(local_vision, "MODEL", model)
    monkeypatch.setattr(local_vision, "LABELS", labels)
    monkeypatch.setattr(local_vision.shutil, "which", lambda _: "node")
    monkeypatch.setattr(local_vision.subprocess, "run", worker)
    return worker


def test_confident_match_returns_tentative_result(monkeypatch, tmp_path):
    worker = setup_classifier(monkeypatch, tmp_path, 0.92)
    result = local_vision.predict(photo(texture=True), "en")
    assert (result.crop, result.likely_problem, result.confidence) == (
        "Tomato", "Tomato with Early Blight", "medium",
    )
    assert len(worker.call_args.kwargs["input"]) == 3 * 224 * 224 * 4


def test_low_score_and_flat_input_abstain(monkeypatch, tmp_path):
    worker = setup_classifier(monkeypatch, tmp_path, 0.74)
    assert local_vision.predict(photo(texture=True), "en").confidence == "low"
    assert local_vision.predict(photo(), "en").confidence == "low"
    worker.assert_called_once()
