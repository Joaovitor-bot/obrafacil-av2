
from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel


class OrcamentoPublico(BaseModel):
    """Informacoes financeiras de acesso publico."""

    valor_previsto: Decimal
    valor_executado: Decimal
    saldo_restante: Decimal
    percentual_executado: Decimal | None


class CronogramaPublico(BaseModel):
    """Informacoes publicas sobre os prazos."""

    data_inicio: date
    previsao_conclusao: date
    data_conclusao_real: date | None


class ObraPublicaResposta(BaseModel):
    """Informacoes de uma obra para o cidadao."""

    id: int
    codigo: str
    nome: str
    descricao: str | None

    categoria: str
    municipio: str
    uf: str

    bairro: str | None
    endereco: str | None

    status: Literal[
        "planejada",
        "andamento",
        "atrasada",
        "concluida"
    ]

    progresso_fisico: Decimal
    destaque: bool

    orcamento: OrcamentoPublico | None
    cronograma: CronogramaPublico | None


class ListaObrasPublicas(BaseModel):
    """Listagem paginada das obras publicas."""

    total: int
    offset: int
    limite: int

    obras: list[ObraPublicaResposta]



class CategoriaPublica(BaseModel):
    id: int
    nome: str


class MunicipioPublico(BaseModel):
    id: int
    nome: str
    uf: str
