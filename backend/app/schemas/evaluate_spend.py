from pydantic import BaseModel, Field

from app.schemas.common import Mood


class EvaluateSpendRequest(BaseModel):
    amount: float = Field(gt=0)
    daily_budget: float = Field(ge=0)
    merchant: str = Field(min_length=1)
    mood: Mood
    latitude: float | None = None
    longitude: float | None = None


class EvaluateSpendResponse(BaseModel):
    impulse_probability: float = Field(ge=0, le=1)
    alert_required: bool
    reason: str
    source: str
