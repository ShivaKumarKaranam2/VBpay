from datetime import datetime
from uuid import uuid4

from sqlalchemy import JSON, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class SocialSplit(Base):
    __tablename__ = "social_splits"

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid4()),
    )
    user_id: Mapped[str] = mapped_column(String, nullable=False)
    transaction_id: Mapped[str | None] = mapped_column(String, nullable=True)
    participants: Mapped[list[str]] = mapped_column(JSON, default=list)
    amounts: Mapped[list[float]] = mapped_column(JSON, default=list)
    settlement_state: Mapped[str] = mapped_column(String, default="open")
    reminder_state: Mapped[str] = mapped_column(String, default="none")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
