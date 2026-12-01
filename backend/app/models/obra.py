
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Obra(Base):
    __tablename__ = "obras"

    __table_args__ = (
        CheckConstraint(
            "status IN ('planejada', 'andamento', 'atrasada', 'concluida')",
            name="ck_obras_status",
        ),
        CheckConstraint(
            "progresso_fisico BETWEEN 0 AND 100",
            name="ck_obras_progresso",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True
    )

    codigo: Mapped[str] = mapped_column(
        String(40), unique=True, nullable=False
    )

    nome: Mapped[str] = mapped_column(
        String(200), nullable=False
    )

    descricao: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    categoria_id: Mapped[int] = mapped_column(
        ForeignKey("categorias.id"), nullable=False
    )

    municipio_id: Mapped[int] = mapped_column(
        ForeignKey("municipios.id"), nullable=False
    )

    secretaria_id: Mapped[int | None] = mapped_column(
        ForeignKey("secretarias.id"), nullable=True
    )

    responsavel_id: Mapped[int | None] = mapped_column(
        ForeignKey("responsaveis.id", ondelete="SET NULL"),
        nullable=True,
    )

    empresa_id: Mapped[int | None] = mapped_column(
        ForeignKey("empresas.id", ondelete="SET NULL"),
        nullable=True,
    )

    bairro: Mapped[str | None] = mapped_column(
        String(150), nullable=True
    )

    endereco: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default="planejada",
    )

    progresso_fisico: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        nullable=False,
        server_default="0",
    )

    destaque: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        server_default=text("false"),
    )

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    atualizado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )
