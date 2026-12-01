
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Secretaria(Base):
    __tablename__ = "secretarias"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    nome: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    sigla: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )
