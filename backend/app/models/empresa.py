
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Empresa(Base):
    __tablename__ = "empresas"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    nome: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        unique=True
    )

    cnpj: Mapped[str | None] = mapped_column(
        String(14),
        unique=True,
        nullable=True
    )

    email: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    telefone: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )
