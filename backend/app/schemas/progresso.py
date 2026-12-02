
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


class ProgressoAtualizar(BaseModel):
    """Dados enviados pelo gestor para atualizar uma obra."""

    status: Literal[
        "planejada",
        "andamento",
        "concluida"
    ]

    progresso_fisico: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2,
    )

    valor_executado: Decimal = Field(
        ge=0,
        max_digits=15,
        decimal_places=2,
    )

    observacao: str | None = Field(
        default=None,
        max_length=2000,
    )

    @model_validator(mode="after")
    def validar_status_progresso(self):

        if (
            self.status == "planejada"
            and self.progresso_fisico != 0
        ):
            raise ValueError(
                "Uma obra planejada deve ter progresso de 0%"
            )

        if (
            self.status == "andamento"
            and self.progresso_fisico >= 100
        ):
            raise ValueError(
                "Uma obra em andamento deve ter progresso menor que 100%"
            )

        if (
            self.status == "concluida"
            and self.progresso_fisico != 100
        ):
            raise ValueError(
                "Uma obra concluida deve ter progresso de 100%"
            )

        return self


class HistoricoProgressoResposta(BaseModel):
    """Dados devolvidos pela API sobre o histórico."""

    id: int
    obra_id: int

    status: Literal[
        "planejada",
        "andamento",
        "atrasada",
        "concluida"
    ]

    progresso_fisico: Decimal
    valor_executado: Decimal

    observacao: str | None
    usuario_id: int | None

    registrado_em: datetime

    model_config = ConfigDict(from_attributes=True)
