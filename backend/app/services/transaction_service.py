from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.schemas.transaction import ConfirmationState, TransactionRequest


def create_or_get_transaction(
    db: Session,
    request: TransactionRequest,
) -> Transaction:
    existing = (
        db.query(Transaction)
        .filter(Transaction.idempotency_key == request.idempotency_key)
        .first()
    )
    if existing:
        if (
            existing.confirmation_state in {"confirmed", "cancelled"}
            and existing.confirmation_state != request.confirmation_state.value
        ):
            raise ValueError("Terminal transaction state cannot change")
        return existing

    transaction = Transaction(
        idempotency_key=request.idempotency_key,
        amount=request.amount,
        merchant=request.merchant,
        merchant_upi_id=request.merchant_upi_id,
        category=request.category,
        mood=request.mood.value if request.mood else None,
        confirmation_state=request.confirmation_state.value,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction
