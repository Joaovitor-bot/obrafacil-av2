
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Orcamento(Base):
    __tablename__ = "orcamentos"

    __table_args__ = (
        CheckConstraint(
            "valor_previsto >= 0",
            name="ck_orcamentos_valor_previsto",
        ),
        CheckConstraint(
            "valor_executado >= 0",
            name="ck_orcamentos_valor_executado",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    obra_id: Mapped[int] = mapped_column(
        ForeignKey("obras.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    valor_previsto: Mapped[Decimal] = mapped_column(
        Numeric(15, 2),
        nullable=False,
    )

    valor_executado: Mapped[Decimal] = mapped_column(
        Numeric(15, 2),
        nullable=False,
        server_default="0",
    )

    atualizado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )
