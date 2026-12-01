
from sqlalchemy import Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Municipio(Base):
    __tablename__ = "municipios"

    __table_args__ = (
        UniqueConstraint(
            "nome",
            "uf",
            name="uq_municipios_nome_uf"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    nome: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    uf: Mapped[str] = mapped_column(
        String(2),
        nullable=False,
        server_default="PE"
    )
