from datetime import datetime
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        default=lambda: str(uuid4()),
    )
    daily_budget: Mapped[float | None] = mapped_column(Numeric(12, 2), nullable=True)
    hourly_income: Mapped[float | None] = mapped_column(Numeric(12, 2), nullable=True)
    persona: Mapped[str] = mapped_column(String, default="neutral")
    strict_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    primary_goal: Mapped[str | None] = mapped_column(String, nullable=True)
    notification_listener_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
