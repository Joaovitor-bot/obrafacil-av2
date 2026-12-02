
from pydantic import BaseModel

from app.schemas.publico import ObraPublicaResposta


class ObraGestaoResposta(ObraPublicaResposta):
    responsavel: str | None


class ListaObrasGestao(BaseModel):
    total: int
    offset: int
    limite: int
    obras: list[ObraGestaoResposta]
