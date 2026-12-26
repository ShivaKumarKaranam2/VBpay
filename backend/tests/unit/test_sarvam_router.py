import asyncio

from app.core.config import settings
from app.schemas.evaluate_spend import EvaluateSpendRequest
from app.services.sarvam_router import SarvamRouter


def test_sarvam_router_uses_deterministic_fallback_without_key(
    monkeypatch,
) -> None:
    monkeypatch.setattr(settings, "sarvam_api_key", "")
    request = EvaluateSpendRequest(
        amount=120,
        daily_budget=100,
        merchant="Coffee Shop",
        mood="bored",
    )

    probability, reason, source = asyncio.run(SarvamRouter().evaluate(request))

    assert source == "deterministic_fallback"
    assert probability > 0.70
    assert "budget" in reason.lower()
