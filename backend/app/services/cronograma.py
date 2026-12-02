
from datetime import date


def calcular_status_obra(
    status_atual: str,
    previsao_conclusao: date | None,
    data_referencia: date | None = None,
) -> str:
    """Calcula automaticamente o status de uma obra."""

    hoje = data_referencia or date.today()

    # Obras concluidas nao possuem atraso em andamento
    if status_atual == "concluida":
        return "concluida"

    # Obras sem cronograma mantem o status original
    if previsao_conclusao is None:
        return status_atual

    # Verifica se o prazo foi ultrapassado
    if previsao_conclusao < hoje:
        return "atrasada"

    # Mantem o status original quando estiver no prazo
    return status_atual
