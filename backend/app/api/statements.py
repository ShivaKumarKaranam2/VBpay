from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies import get_db
from app.schemas.statement import StatementResponse, StatementTransaction
from app.services.statement_service import get_statement

router = APIRouter(prefix="/api", tags=["statements"])


@router.get("/statements/{period}", response_model=StatementResponse)
def statement(period: str, db: Session = Depends(get_db)) -> StatementResponse:
    try:
        total, transactions = get_statement(db, period)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    return StatementResponse(
        period=period,
        total=total,
        transactions=[
            StatementTransaction(
                id=transaction.id,
                amount=float(transaction.amount),
                merchant=transaction.merchant,
                category=transaction.category,
                timestamp=transaction.timestamp.isoformat(),
            )
            for transaction in transactions
        ],
    )
