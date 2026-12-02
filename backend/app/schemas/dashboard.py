
from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel


class IndicadoresObras(BaseModel):
    total_obras: int
    planejadas: int
    em_andamento: int
    atrasadas: int
    concluidas: int
    progresso_medio: Decimal


class IndicadoresFinanceiros(BaseModel):
    valor_previsto_total: Decimal
    valor_executado_total: Decimal
    saldo_restante: Decimal
    percentual_executado: Decimal | None

    obras_com_orcamento: int
    obras_sem_orcamento: int
    obras_acima_orcamento: int


class DistribuicaoCategoria(BaseModel):
    categoria_id: int
    categoria: str
    quantidade: int

    valor_previsto: Decimal
    valor_executado: Decimal
    percentual_executado: Decimal | None


class AlertaObra(BaseModel):
    id: int
    nome: str

    tipo: Literal["atrasada", "atencao"]

    previsao_conclusao: date
    dias_restantes: int
    progresso_fisico: Decimal


class DashboardResposta(BaseModel):
    obras: IndicadoresObras
    financeiro: IndicadoresFinanceiros
    categorias: list[DistribuicaoCategoria]
    alertas: list[AlertaObra]
