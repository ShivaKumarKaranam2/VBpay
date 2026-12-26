from app.core.init_db import init_db
from app.db.session import SessionLocal
from app.models.transaction import Transaction


def seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        if not db.query(Transaction).filter(Transaction.demo_data.is_(True)).first():
            db.add(
                Transaction(
                    idempotency_key="demo-coffee-1",
                    amount=75,
                    merchant="Demo Coffee Shop",
                    category="food",
                    confirmation_state="confirmed",
                    demo_data=True,
                )
            )
            db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
