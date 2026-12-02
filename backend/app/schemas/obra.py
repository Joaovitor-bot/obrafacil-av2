
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


class ObraBase(BaseModel):
    """Campos comuns de uma obra."""

    codigo: str = Field(min_length=1, max_length=40)
    nome: str = Field(min_length=1, max_length=200)

    descricao: str | None = None

    categoria_id: int = Field(gt=0)
    municipio_id: int = Field(gt=0)

    secretaria_id: int | None = Field(default=None, gt=0)
    responsavel_id: int | None = Field(default=None, gt=0)
    empresa_id: int | None = Field(default=None, gt=0)

    bairro: str | None = Field(default=None, max_length=150)
    endereco: str | None = Field(default=None, max_length=255)

    progresso_fisico: Decimal = Field(
        default=Decimal("0"),
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2,
    )

    destaque: bool = False


class ObraCriar(ObraBase):
    """Dados recebidos no cadastro de obras."""

    status: Literal[
        "planejada",
        "andamento",
        "concluida"
    ] = "planejada"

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


class ObraAtualizar(ObraBase):
    """Dados recebidos na edição de obras."""

    status: Literal[
        "planejada",
        "andamento",
        "concluida"
    ]


class ObraResposta(ObraBase):
    """Dados devolvidos pela API."""

    id: int

    status: Literal[
        "planejada",
        "andamento",
        "atrasada",
        "concluida"
    ]

    criado_em: datetime
    atualizado_em: datetime

    model_config = ConfigDict(from_attributes=True)



class ObraConsultaResposta(ObraResposta):
    '''Resposta de consulta com status automatico.'''

    status_calculado: Literal[
        "planejada",
        "andamento",
        "atrasada",
        "concluida"
    ]
