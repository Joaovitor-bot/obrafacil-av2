
from datetime import date

from pydantic import (
    BaseModel,
    ConfigDict,
    model_validator,
)


class CronogramaAtualizar(BaseModel):
    """Dados enviados para definir o cronograma."""

    data_inicio: date
    previsao_conclusao: date

    @model_validator(mode="after")
    def validar_datas(self):

        if self.previsao_conclusao < self.data_inicio:
            raise ValueError(
                "A previsao de conclusao nao pode ser anterior a data de inicio"
            )

        return self


class CronogramaResposta(BaseModel):
    """Dados do cronograma devolvidos pela API."""

    id: int
    obra_id: int

    data_inicio: date
    previsao_conclusao: date
    data_conclusao_real: date | None

    model_config = ConfigDict(from_attributes=True)
