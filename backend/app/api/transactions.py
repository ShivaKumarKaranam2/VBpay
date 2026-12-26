from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import get_db
from app.schemas.transaction import TransactionRequest, TransactionResponse
from app.services.transaction_service import create_or_get_transaction

router = APIRouter(prefix="/api", tags=["transactions"])


@router.post("/transactions", response_model=TransactionResponse)
def create_transaction(
    request: TransactionRequest,
    db: Session = Depends(get_db),
) -> TransactionResponse:
    try:
        transaction = create_or_get_transaction(db, request)
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    return TransactionResponse(
        id=transaction.id,
        idempotency_key=transaction.idempotency_key,
        confirmation_state=transaction.confirmation_state,
    )
