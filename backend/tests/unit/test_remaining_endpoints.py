import asyncio

import httpx

from app.main import app


def request(method: str, path: str, json: dict | None = None) -> httpx.Response:
    async def execute() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            return await client.request(method, path, json=json)

    return asyncio.run(execute())


def test_voice_parse_endpoint() -> None:
    response = request(
        "POST",
        "/api/voice-parse",
        {"text": "Paid ₹250 at Coffee Shop", "language": "en-IN"},
    )
    assert response.status_code == 200
    assert response.json()["amount"] == 250
    assert response.json()["parsed"] is True


def test_coach_chat_endpoint(monkeypatch) -> None:
    from app.core.config import settings

    monkeypatch.setattr(settings, "sarvam_api_key", "")
    response = request(
        "POST",
        "/api/coach/chat",
        {"message": "Should I buy coffee?", "persona": "Impulse Sprinter"},
    )
    assert response.status_code == 200
    assert response.json()["model"] == "deterministic_coach"


def test_persona_submit_endpoint() -> None:
    response = request(
        "POST",
        "/api/persona/submit",
        {"answers": ["quick impulse now"]},
    )
    assert response.status_code == 200
    assert response.json()["persona"] == "Impulse Sprinter"


def test_statement_endpoint() -> None:
    response = request("GET", "/api/statements/daily")
    assert response.status_code == 200
    assert response.json()["period"] == "daily"
