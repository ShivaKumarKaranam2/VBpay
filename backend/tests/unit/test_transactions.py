import asyncio

import httpx

from app.main import app


def test_transaction_submission_is_idempotent() -> None:
    async def request() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            payload = {
                "idempotency_key": "pending-demo-1",
                "amount": 75,
                "merchant": "Coffee Shop",
                "confirmation_state": "confirmed",
            }
            first = await client.post("/api/transactions", json=payload)
            second = await client.post("/api/transactions", json=payload)
            assert first.status_code == 200
            assert second.status_code == 200
            assert first.json()["id"] == second.json()["id"]
            return second

    response = asyncio.run(request())

    assert response.json()["confirmation_state"] == "confirmed"


def test_terminal_transaction_cannot_change_state() -> None:
    async def request() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            payload = {
                "idempotency_key": "pending-terminal-1",
                "amount": 60,
                "merchant": "Demo Merchant",
                "confirmation_state": "confirmed",
            }
            first = await client.post("/api/transactions", json=payload)
            payload["confirmation_state"] = "cancelled"
            second = await client.post("/api/transactions", json=payload)
            assert first.status_code == 200
            return second

    response = asyncio.run(request())

    assert response.status_code == 409
