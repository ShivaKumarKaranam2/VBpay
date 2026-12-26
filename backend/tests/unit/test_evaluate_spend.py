import asyncio

import httpx

from app.main import app


def test_evaluate_spend_returns_alert_for_over_budget() -> None:
    async def request() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/evaluate-spend",
                json={
                    "amount": 120,
                    "daily_budget": 100,
                    "merchant": "Coffee Shop",
                    "mood": "bored",
                },
            )

    response = asyncio.run(request())

    assert response.status_code == 200
    assert response.json()["alert_required"] is True
    assert response.json()["source"] == "deterministic_fallback"


def test_evaluate_spend_rejects_invalid_amount() -> None:
    async def request() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/evaluate-spend",
                json={
                    "amount": 0,
                    "daily_budget": 100,
                    "merchant": "Coffee Shop",
                    "mood": "bored",
                },
            )

    response = asyncio.run(request())

    assert response.status_code == 422
