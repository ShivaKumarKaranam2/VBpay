from datetime import datetime
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Integer, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (UniqueConstraint("idempotency_key"),)

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid4()),
    )
    user_id: Mapped[str | None] = mapped_column(String, nullable=True)
    idempotency_key: Mapped[str] = mapped_column(String, nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    merchant: Mapped[str] = mapped_column(String, nullable=False)
    merchant_upi_id: Mapped[str | None] = mapped_column(String, nullable=True)
    category: Mapped[str] = mapped_column(String, default="uncategorized")
    direction: Mapped[str] = mapped_column(String, default="debit")
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    latitude: Mapped[float | None] = mapped_column(Numeric(9, 6), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(9, 6), nullable=True)
    mood: Mapped[str | None] = mapped_column(String, nullable=True)
    repeat_visit_count: Mapped[int] = mapped_column(Integer, default=0)
    impulse_probability: Mapped[float | None] = mapped_column(
        Numeric(4, 3),
        nullable=True,
    )
    risk_reason: Mapped[str | None] = mapped_column(String, nullable=True)
    confirmation_state: Mapped[str] = mapped_column(String, nullable=False)
    demo_data: Mapped[bool] = mapped_column(Boolean, default=False)
