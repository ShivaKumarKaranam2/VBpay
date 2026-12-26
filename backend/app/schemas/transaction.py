from enum import Enum

from pydantic import BaseModel, Field

from app.schemas.common import Mood


class ConfirmationState(str, Enum):
    pending = "pending"
    confirmed = "confirmed"
    cancelled = "cancelled"


class TransactionRequest(BaseModel):
    idempotency_key: str = Field(min_length=1)
    amount: float = Field(gt=0)
    merchant: str = Field(min_length=1)
    merchant_upi_id: str | None = None
    category: str = "uncategorized"
    mood: Mood | None = None
    confirmation_state: ConfirmationState


class TransactionResponse(BaseModel):
    id: str
    idempotency_key: str
    confirmation_state: ConfirmationState
