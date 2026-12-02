from sqlalchemy import and_, or_, case, func
from app.schemas.publico import ListaObrasPublicas


from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.obra import Obra
from app.models.categoria import Categoria
from app.models.municipio import Municipio
from app.models.orcamento import Orcamento
from app.models.cronograma import Cronograma

from app.services.cronograma import calcular_status_obra

from app.schemas.publico import (
    ObraPublicaResposta,
    OrcamentoPublico,
    CronogramaPublico,
)


def consulta_obras_publicas():
    """Monta a consulta base das obras publicas."""

    return (
        select(
            Obra,
            Categoria.nome,
            Municipio.nome,
            Municipio.uf,
            Orcamento,
            Cronograma
        )
        .select_from(Obra)
        .join(
            Categoria,
            Categoria.id == Obra.categoria_id
        )
        .join(
            Municipio,
            Municipio.id == Obra.municipio_id
        )
        .outerjoin(
            Orcamento,
            Orcamento.obra_id == Obra.id
        )
        .outerjoin(
            Cronograma,
            Cronograma.obra_id == Obra.id
        )
    )


def montar_obra_publica(
    registro,
    hoje: date
) -> ObraPublicaResposta:

    (
        obra,
        categoria,
        municipio,
        uf,
        orcamento,
        cronograma
    ) = registro

    prazo = (
        cronograma.previsao_conclusao
        if cronograma else None
    )

    status_calculado = calcular_status_obra(
        obra.status,
        prazo,
        hoje
    )

    orcamento_publico = None

    if orcamento is not None:

        percentual = None

        if orcamento.valor_previsto > 0:

            percentual = (
                orcamento.valor_executado
                / orcamento.valor_previsto
                * 100
            ).quantize(Decimal("0.01"))

        orcamento_publico = OrcamentoPublico(
            valor_previsto=orcamento.valor_previsto,
            valor_executado=orcamento.valor_executado,
            saldo_restante=(
                orcamento.valor_previsto
                - orcamento.valor_executado
            ),
            percentual_executado=percentual
        )

    cronograma_publico = None

    if cronograma is not None:

        cronograma_publico = CronogramaPublico(
            data_inicio=cronograma.data_inicio,
            previsao_conclusao=cronograma.previsao_conclusao,
            data_conclusao_real=cronograma.data_conclusao_real
        )

    return ObraPublicaResposta(
        id=obra.id,
        codigo=obra.codigo,
        nome=obra.nome,
        descricao=obra.descricao,
        categoria=categoria,
        municipio=municipio,
        uf=uf,
        bairro=obra.bairro,
        endereco=obra.endereco,
        status=status_calculado,
        progresso_fisico=obra.progresso_fisico,
        destaque=obra.destaque,
        orcamento=orcamento_publico,
        cronograma=cronograma_publico
    )


def buscar_obra_publica(
    db: Session,
    obra_id: int
) -> ObraPublicaResposta | None:
    """Consulta uma obra pelo identificador."""

    consulta = consulta_obras_publicas().where(
        Obra.id == obra_id
    )

    registro = db.execute(consulta).one_or_none()

    if registro is None:
        return None

    return montar_obra_publica(
        registro,
        date.today()
    )



def listar_obras_publicas(
    db: Session,
    busca: str | None = None,
    categoria_id: int | None = None,
    municipio_id: int | None = None,
    status: str | None = None,
    destaque: bool | None = None,
    offset: int = 0,
    limite: int = 20
) -> ListaObrasPublicas:
    """Lista obras publicas com filtros e paginacao."""

    hoje = date.today()

    consulta = consulta_obras_publicas()

    # Pesquisa textual
    if busca and busca.strip():

        termo = busca.strip()

        consulta = consulta.where(
            or_(
                Obra.nome.icontains(
                    termo,
                    autoescape=True
                ),
                Obra.codigo.icontains(
                    termo,
                    autoescape=True
                )
            )
        )

    # Filtro por categoria
    if categoria_id is not None:

        consulta = consulta.where(
            Obra.categoria_id == categoria_id
        )

    # Filtro por municipio
    if municipio_id is not None:

        consulta = consulta.where(
            Obra.municipio_id == municipio_id
        )

    # Status calculado automaticamente
    status_calculado = case(
        (
            Obra.status == "concluida",
            "concluida"
        ),
        (
            and_(
                Cronograma.previsao_conclusao.is_not(None),
                Cronograma.previsao_conclusao < hoje
            ),
            "atrasada"
        ),
        else_=Obra.status
    )

    if status is not None:

        consulta = consulta.where(
            status_calculado == status
        )

    # Filtro por destaque
    if destaque is not None:

        consulta = consulta.where(
            Obra.destaque == destaque
        )

    # Conta todos os resultados filtrados
    total = db.scalar(
        select(func.count()).select_from(
            consulta.subquery()
        )
    )

    # Aplica ordenacao e paginacao
    consulta = (
        consulta
        .order_by(
            Obra.destaque.desc(),
            Obra.id.desc()
        )
        .offset(offset)
        .limit(limite)
    )

    registros = db.execute(consulta).all()

    obras = [
        montar_obra_publica(registro, hoje)
        for registro in registros
    ]

    return ListaObrasPublicas(
        total=total or 0,
        offset=offset,
        limite=limite,
        obras=obras
    )
