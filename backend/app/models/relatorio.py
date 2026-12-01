
from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Relatorio(Base):
    __tablename__ = "relatorios"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    usuario_id: Mapped[int | None] = mapped_column(
        ForeignKey("usuarios.id", ondelete="SET NULL"),
        nullable=True,
    )

    tipo: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    formato: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        server_default="xlsx",
    )

    nome_arquivo: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    gerado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
