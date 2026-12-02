
from decimal import Decimal

from pydantic import BaseModel


class IndicadoresObras(BaseModel):
    """Indicadores gerais das obras publicas."""

    total_obras: int
    planejadas: int
    em_andamento: int
    atrasadas: int
    concluidas: int

    progresso_medio: Decimal


class IndicadoresFinanceiros(BaseModel):
    """Indicadores financeiros das obras."""

    valor_previsto_total: Decimal
    valor_executado_total: Decimal
    saldo_restante: Decimal

    percentual_executado: Decimal | None

    obras_com_orcamento: int
    obras_sem_orcamento: int
    obras_acima_orcamento: int


class DistribuicaoCategoria(BaseModel):
    """Quantidade de obras por categoria."""

    categoria_id: int
    categoria: str
    quantidade: int


class DashboardResposta(BaseModel):
    """Resposta completa do dashboard."""

    obras: IndicadoresObras
    financeiro: IndicadoresFinanceiros
    categorias: list[DistribuicaoCategoria]
