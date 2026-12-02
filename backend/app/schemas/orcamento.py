
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class OrcamentoAtualizar(BaseModel):
    """Dados enviados para definir o orçamento da obra."""

    valor_previsto: Decimal = Field(
        ge=0,
        max_digits=15,
        decimal_places=2,
    )


class OrcamentoResposta(BaseModel):
    """Dados financeiros devolvidos pela API."""

    id: int
    obra_id: int
    valor_previsto: Decimal
    valor_executado: Decimal
    atualizado_em: datetime

    model_config = ConfigDict(from_attributes=True)
