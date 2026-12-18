from unittest.mock import AsyncMock, Mock

import pytest

from app.services import dnotify


@pytest.fixture
def client(monkeypatch):
    sdk = Mock(current_model="test-model", ai_enabled=True)
    sdk.connect = AsyncMock()
    sdk.disconnect = AsyncMock()
    sdk.send_ai = AsyncMock(return_value={"data": {"message": '["focus","frame","light"]'}})
    constructor = Mock(return_value=sdk)
    monkeypatch.setattr(dnotify, "DNotifier", constructor)
    monkeypatch.setattr(dnotify, "DNOTIFIER_APP_ID", "test-id")
    monkeypatch.setattr(dnotify, "DNOTIFY_API_KEY", "test-secret")
    return sdk


def test_uses_dnotifier_tip_order_with_no_image_or_history(client):
    import asyncio

    tips = asyncio.run(dnotify.photo_tips("dim", "ur"))
    assert tips[0] == dnotify.TIPS["ur"]["focus"]
    request = client.send_ai.await_args.kwargs
    assert set(request["message"]) == {"text"}
    assert request["save_history"] is False
    assert "dim" in request["message"]["text"]
    client.disconnect.assert_awaited_once()


def test_no_default_model_skips_inference(client):
    import asyncio

    client.current_model = None
    tips = asyncio.run(dnotify.photo_tips("dim", "en"))
    assert tips[0] == dnotify.TIPS["en"]["light"]
    client.send_ai.assert_not_awaited()


def test_rejects_unexpected_model_output(client):
    import asyncio

    client.send_ai.return_value = {"data": {"message": "unrecognizable output"}}
    tips = asyncio.run(dnotify.photo_tips("balanced", "en"))
    assert tips[0] == dnotify.TIPS["en"]["frame"]
