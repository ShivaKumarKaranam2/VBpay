from openai import AsyncOpenAI

from app.core.config import settings
from app.schemas.evaluate_spend import EvaluateSpendRequest
from app.services.risk_fallback import deterministic_risk


class SarvamRouter:
    async def evaluate(self, request: EvaluateSpendRequest) -> tuple[float, str, str]:
        if not settings.sarvam_api_key:
            probability, reason = deterministic_risk(
                request.amount,
                request.daily_budget,
                request.mood,
            )
            return probability, reason, "deterministic_fallback"

        client = AsyncOpenAI(
            api_key=settings.sarvam_api_key,
            base_url=settings.sarvam_base_url,
        )
        try:
            response = await client.chat.completions.create(
                model=settings.sarvam_prism_model,
                messages=[
                    {
                        "role": "user",
                        "content": (
                            "Return only a JSON object with impulse_probability "
                            "between 0 and 1."
                        ),
                    }
                ],
                max_tokens=0,
            )
            content = response.choices[0].message.content or "{}"
            probability = float(content.strip())
            if not 0 <= probability <= 1:
                raise ValueError("Probability outside range")
            return probability, "Sarvam Prism impulse probability", "sarvam_prism"
        except Exception:
            probability, reason = deterministic_risk(
                request.amount,
                request.daily_budget,
                request.mood,
            )
            return probability, reason, "deterministic_fallback"
