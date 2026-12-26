from fastapi import APIRouter

from app.schemas.evaluate_spend import EvaluateSpendRequest, EvaluateSpendResponse
from app.services.sarvam_router import SarvamRouter

router = APIRouter(prefix="/api", tags=["spend"])


@router.post("/evaluate-spend", response_model=EvaluateSpendResponse)
async def evaluate_spend(request: EvaluateSpendRequest) -> EvaluateSpendResponse:
    probability, reason, source = await SarvamRouter().evaluate(request)
    alert_required = request.amount > request.daily_budget or probability > 0.70
    return EvaluateSpendResponse(
        impulse_probability=probability,
        alert_required=alert_required,
        reason=reason,
        source=source,
    )
