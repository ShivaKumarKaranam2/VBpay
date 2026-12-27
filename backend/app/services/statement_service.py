from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.transaction import Transaction


def get_statement(db: Session, period: str) -> tuple[float, list[Transaction]]:
    now = datetime.utcnow()
    windows = {
        "daily": timedelta(days=1),
        "weekly": timedelta(days=7),
        "monthly": timedelta(days=30),
        "yearly": timedelta(days=365),
    }
    if period not in windows:
        raise ValueError("Unsupported statement period")

    transactions = (
        db.query(Transaction)
        .filter(Transaction.timestamp >= now - windows[period])
        .order_by(Transaction.timestamp.desc())
        .all()
    )
    total = sum(float(transaction.amount) for transaction in transactions)
    return total, transactions
