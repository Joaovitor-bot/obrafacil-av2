
from datetime import date

from sqlalchemy import (
    CheckConstraint,
    Date,
    ForeignKey,
    Integer,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Cronograma(Base):
    __tablename__ = "cronogramas"

    __table_args__ = (
        CheckConstraint(
            "previsao_conclusao >= data_inicio",
            name="ck_cronogramas_datas",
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

    data_inicio: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    previsao_conclusao: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    data_conclusao_real: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )
