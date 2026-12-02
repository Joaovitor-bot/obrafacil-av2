
from collections import defaultdict
from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.obra import Obra
from app.models.orcamento import Orcamento
from app.models.cronograma import Cronograma
from app.models.categoria import Categoria

from app.services.cronograma import calcular_status_obra

from app.schemas.dashboard import (
    DashboardResposta,
    IndicadoresObras,
    IndicadoresFinanceiros,
    DistribuicaoCategoria,
    AlertaObra,
)


def calcular_percentual(previsto, executado):

    if previsto <= 0:
        return None

    return (
        executado / previsto * 100
    ).quantize(Decimal("0.01"))


def gerar_dashboard(db: Session) -> DashboardResposta:

    hoje = date.today()

    consulta = (
        select(
            Obra,
            Cronograma.previsao_conclusao,
            Orcamento
        )
        .select_from(Obra)
        .outerjoin(
            Cronograma,
            Cronograma.obra_id == Obra.id
        )
        .outerjoin(
            Orcamento,
            Orcamento.obra_id == Obra.id
        )
    )

    registros = db.execute(consulta).all()

    total_obras = len(registros)

    contadores = {
        "planejada": 0,
        "andamento": 0,
        "atrasada": 0,
        "concluida": 0,
    }

    soma_progresso = Decimal("0.00")

    valor_previsto_total = Decimal("0.00")
    valor_executado_total = Decimal("0.00")

    obras_com_orcamento = 0
    obras_acima_orcamento = 0

    alertas = []

    totais_categorias = defaultdict(
        lambda: {
            "quantidade": 0,
            "previsto": Decimal("0.00"),
            "executado": Decimal("0.00"),
        }
    )

    for obra, prazo, orcamento in registros:

        status_calculado = calcular_status_obra(
            obra.status,
            prazo,
            hoje
        )

        contadores[status_calculado] += 1

        soma_progresso += obra.progresso_fisico

        categoria = totais_categorias[obra.categoria_id]

        categoria["quantidade"] += 1

        if orcamento is not None:

            obras_com_orcamento += 1

            previsto = orcamento.valor_previsto
            executado = orcamento.valor_executado

            valor_previsto_total += previsto
            valor_executado_total += executado

            categoria["previsto"] += previsto
            categoria["executado"] += executado

            if executado > previsto:
                obras_acima_orcamento += 1

        # ALERTAS DE PRAZO

        if prazo is not None and status_calculado != "concluida":

            dias_restantes = (prazo - hoje).days

            if dias_restantes <= 15:

                tipo = (
                    "atrasada"
                    if dias_restantes < 0
                    else "atencao"
                )

                alertas.append(
                    AlertaObra(
                        id=obra.id,
                        nome=obra.nome,
                        tipo=tipo,
                        previsao_conclusao=prazo,
                        dias_restantes=dias_restantes,
                        progresso_fisico=obra.progresso_fisico
                    )
                )

    # INDICADORES DE OBRAS

    progresso_medio = Decimal("0.00")

    if total_obras > 0:

        progresso_medio = (
            soma_progresso / total_obras
        ).quantize(Decimal("0.01"))

    indicadores_obras = IndicadoresObras(
        total_obras=total_obras,
        planejadas=contadores["planejada"],
        em_andamento=contadores["andamento"],
        atrasadas=contadores["atrasada"],
        concluidas=contadores["concluida"],
        progresso_medio=progresso_medio
    )

    # INDICADORES FINANCEIROS

    indicadores_financeiros = IndicadoresFinanceiros(
        valor_previsto_total=valor_previsto_total,
        valor_executado_total=valor_executado_total,
        saldo_restante=(
            valor_previsto_total - valor_executado_total
        ),
        percentual_executado=calcular_percentual(
            valor_previsto_total,
            valor_executado_total
        ),
        obras_com_orcamento=obras_com_orcamento,
        obras_sem_orcamento=(
            total_obras - obras_com_orcamento
        ),
        obras_acima_orcamento=obras_acima_orcamento
    )

    # EXECUCAO FINANCEIRA POR CATEGORIA

    consulta_categorias = select(
        Categoria
    ).order_by(Categoria.nome)

    categorias = []

    for categoria in db.scalars(consulta_categorias).all():

        totais = totais_categorias[categoria.id]

        categorias.append(
            DistribuicaoCategoria(
                categoria_id=categoria.id,
                categoria=categoria.nome,
                quantidade=totais["quantidade"],
                valor_previsto=totais["previsto"],
                valor_executado=totais["executado"],
                percentual_executado=calcular_percentual(
                    totais["previsto"],
                    totais["executado"]
                )
            )
        )

    # Prioriza obras com maior atraso

    alertas.sort(
        key=lambda alerta: (
            alerta.dias_restantes,
            alerta.id
        )
    )

    return DashboardResposta(
        obras=indicadores_obras,
        financeiro=indicadores_financeiros,
        categorias=categorias,
        alertas=alertas[:5]
    )
