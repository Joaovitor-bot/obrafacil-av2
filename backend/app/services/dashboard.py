
from datetime import date
from decimal import Decimal

from sqlalchemy import select, func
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
)


def gerar_dashboard(db: Session) -> DashboardResposta:
    """Calcula os indicadores gerais do ObraFacil."""

    hoje = date.today()

    # ==========================================
    # INDICADORES DE OBRAS
    # ==========================================

    consulta = (
        select(
            Obra,
            Cronograma.previsao_conclusao,
            Orcamento
        )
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

    for obra, prazo, orcamento in registros:

        status_calculado = calcular_status_obra(
            obra.status,
            prazo,
            hoje
        )

        contadores[status_calculado] += 1

        soma_progresso += obra.progresso_fisico

        if orcamento is not None:

            obras_com_orcamento += 1

            valor_previsto_total += orcamento.valor_previsto

            valor_executado_total += orcamento.valor_executado

            if orcamento.valor_executado > orcamento.valor_previsto:
                obras_acima_orcamento += 1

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

    # ==========================================
    # INDICADORES FINANCEIROS
    # ==========================================

    saldo_restante = (
        valor_previsto_total - valor_executado_total
    )

    percentual_executado = None

    if valor_previsto_total > 0:

        percentual_executado = (
            valor_executado_total
            / valor_previsto_total
            * 100
        ).quantize(Decimal("0.01"))

    indicadores_financeiros = IndicadoresFinanceiros(
        valor_previsto_total=valor_previsto_total,
        valor_executado_total=valor_executado_total,
        saldo_restante=saldo_restante,
        percentual_executado=percentual_executado,
        obras_com_orcamento=obras_com_orcamento,
        obras_sem_orcamento=total_obras - obras_com_orcamento,
        obras_acima_orcamento=obras_acima_orcamento
    )

    # ==========================================
    # DISTRIBUICAO POR CATEGORIA
    # ==========================================

    consulta_categorias = (
        select(
            Categoria.id,
            Categoria.nome,
            func.count(Obra.id)
        )
        .outerjoin(
            Obra,
            Obra.categoria_id == Categoria.id
        )
        .group_by(
            Categoria.id,
            Categoria.nome
        )
        .order_by(Categoria.nome)
    )

    categorias = [
        DistribuicaoCategoria(
            categoria_id=categoria_id,
            categoria=nome,
            quantidade=quantidade
        )
        for categoria_id, nome, quantidade
        in db.execute(consulta_categorias).all()
    ]

    # ==========================================
    # RESPOSTA COMPLETA
    # ==========================================

    return DashboardResposta(
        obras=indicadores_obras,
        financeiro=indicadores_financeiros,
        categorias=categorias
    )
