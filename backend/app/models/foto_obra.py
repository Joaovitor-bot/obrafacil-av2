from sqlalchemy import Column, Integer, LargeBinary, ForeignKey

from app.database import Base
from app.models.obra import Obra


class FotoObra(Base):

    __tablename__ = "fotos_obras"

    obra_id = Column(
        Integer,
        ForeignKey(
            f"{Obra.__tablename__}.id",
            ondelete="CASCADE"
        ),
        primary_key=True
    )

    imagem = Column(
        LargeBinary,
        nullable=False
    )
