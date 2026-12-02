
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import exigir_gestor

from app.models.usuario import Usuario
from app.models.obra import Obra
from app.models.categoria import Categoria
from app.models.municipio import Municipio
from app.models.secretaria import Secretaria
from app.models.responsavel import Responsavel
from app.models.empresa import Empresa
from app.models.orcamento import Orcamento


from app.schemas.obra import (
    ObraCriar,
    ObraAtualizar,
    ObraResposta,
)


from app.schemas.orcamento import (
    OrcamentoAtualizar,
    OrcamentoResposta,
)


router = APIRouter(
    prefix="/api/obras",
    tags=["Obras"]
)


# ==========================================
# POST - CADASTRAR OBRA
# ==========================================

@router.post(
    "",
    response_model=ObraResposta,
    status_code=status.HTTP_201_CREATED
)
def cadastrar_obra(
    dados: ObraCriar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Cadastra uma obra pública no PostgreSQL."""

    obra_existente = db.scalar(
        select(Obra.id).where(
            Obra.codigo == dados.codigo
        )
    )

    if obra_existente is not None:
        raise HTTPException(
            status_code=409,
            detail="Já existe uma obra com esse código"
        )

    referencias = {
        "categoria_id": Categoria,
        "municipio_id": Municipio,
        "secretaria_id": Secretaria,
        "responsavel_id": Responsavel,
        "empresa_id": Empresa,
    }

    for campo, modelo in referencias.items():
        identificador = getattr(dados, campo)

        if identificador is not None:
            registro = db.get(modelo, identificador)

            if registro is None:
                raise HTTPException(
                    status_code=422,
                    detail=f"{campo}: registro não encontrado"
                )

    nova_obra = Obra(**dados.model_dump())

    db.add(nova_obra)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Não foi possível cadastrar a obra: conflito de dados"
        ) from None

    db.refresh(nova_obra)

    return nova_obra


# ==========================================
# GET - LISTAR OBRAS
# ==========================================

@router.get(
    "",
    response_model=list[ObraResposta],
    status_code=status.HTTP_200_OK
)
def listar_obras(
    offset: int = Query(default=0, ge=0),
    limite: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Lista as obras cadastradas no PostgreSQL."""

    consulta = (
        select(Obra)
        .order_by(Obra.id)
        .offset(offset)
        .limit(limite)
    )

    obras = db.scalars(consulta).all()

    return obras


# ==========================================
# GET - CONSULTAR OBRA POR ID
# ==========================================

@router.get(
    "/{obra_id}",
    response_model=ObraResposta,
    status_code=status.HTTP_200_OK
)
def consultar_obra(
    obra_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Consulta uma obra específica pelo ID."""

    obra = db.get(Obra, obra_id)

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra não encontrada"
        )

    return obra


# ==========================================
# PUT - EDITAR OBRA
# ==========================================

@router.put(
    "/{obra_id}",
    response_model=ObraResposta,
    status_code=status.HTTP_200_OK
)
def atualizar_obra(
    obra_id: int,
    dados: ObraAtualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Atualiza os dados de uma obra existente."""

    # Busca a obra pelo ID
    obra = db.scalar(
        select(Obra)
        .where(Obra.id == obra_id)
        .with_for_update()
    )

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra não encontrada"
        )

    # Verifica se outra obra utiliza o código informado
    if (
        dados.status != obra.status
        or dados.progresso_fisico != obra.progresso_fisico
    ):
        raise HTTPException(
            status_code=409,
            detail="Utilize a rota de progresso para alterar o status ou percentual da obra"
        )

    obra_duplicada = db.scalar(
        select(Obra.id).where(
            Obra.codigo == dados.codigo,
            Obra.id != obra_id
        )
    )

    if obra_duplicada is not None:
        raise HTTPException(
            status_code=409,
            detail="Já existe outra obra com esse código"
        )

    # Valida os registros relacionados
    referencias = {
        "categoria_id": Categoria,
        "municipio_id": Municipio,
        "secretaria_id": Secretaria,
        "responsavel_id": Responsavel,
        "empresa_id": Empresa,
    }

    for campo, modelo in referencias.items():
        identificador = getattr(dados, campo)

        if identificador is not None:
            registro = db.get(modelo, identificador)

            if registro is None:
                raise HTTPException(
                    status_code=422,
                    detail=f"{campo}: registro não encontrado"
                )

    # Atualiza os campos da obra
    for campo, valor in dados.model_dump(exclude={"status", "progresso_fisico"}).items():
        setattr(obra, campo, valor)

    # Salva as alterações no PostgreSQL
    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Não foi possível atualizar a obra: conflito de dados"
        ) from None

    db.refresh(obra)

    return obra



# ==========================================
# PUT - DEFINIR ORÇAMENTO DA OBRA
# ==========================================

@router.put(
    "/{obra_id}/orcamento",
    response_model=OrcamentoResposta,
    status_code=status.HTTP_200_OK
)
def definir_orcamento(
    obra_id: int,
    dados: OrcamentoAtualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Cadastra ou atualiza o orçamento de uma obra."""

    # Verifica se a obra existe e bloqueia alterações simultâneas
    obra = db.scalar(
        select(Obra)
        .where(Obra.id == obra_id)
        .with_for_update()
    )

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra não encontrada"
        )

    # Busca o orçamento existente
    orcamento = db.scalar(
        select(Orcamento).where(
            Orcamento.obra_id == obra_id
        )
    )

    if orcamento is None:
        # Cria o primeiro orçamento da obra
        orcamento = Orcamento(
            obra_id=obra_id,
            valor_previsto=dados.valor_previsto,
            valor_executado=0
        )

        db.add(orcamento)

    else:
        # Atualiza o orçamento sem apagar os gastos
        orcamento.valor_previsto = dados.valor_previsto

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Não foi possível salvar o orçamento"
        ) from None

    db.refresh(orcamento)

    return orcamento

# ==========================================
# PATCH - ATUALIZAR PROGRESSO DA OBRA
# ==========================================

from app.models.historico_progresso import HistoricoProgresso

from app.schemas.progresso import (
    ProgressoAtualizar,
    HistoricoProgressoResposta,
)


@router.patch(
    "/{obra_id}/progresso",
    response_model=HistoricoProgressoResposta,
    status_code=status.HTTP_200_OK
)
def atualizar_progresso(
    obra_id: int,
    dados: ProgressoAtualizar,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Atualiza o progresso fisico e financeiro da obra."""

    # Busca e bloqueia a obra durante a atualizacao
    obra = db.scalar(
        select(Obra)
        .where(Obra.id == obra_id)
        .with_for_update()
    )

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra não encontrada"
        )

    # Busca o orcamento
    orcamento = db.scalar(
        select(Orcamento).where(
            Orcamento.obra_id == obra_id
        )
    )

    if orcamento is None:
        raise HTTPException(
            status_code=409,
            detail="Defina o orçamento da obra antes de atualizar o progresso"
        )

    # Atualiza os dados da obra
    obra.status = dados.status
    obra.progresso_fisico = dados.progresso_fisico

    # Atualiza os gastos financeiros
    orcamento.valor_executado = dados.valor_executado

    # Registra o historico
    historico = HistoricoProgresso(
        obra_id=obra_id,
        status=dados.status,
        progresso_fisico=dados.progresso_fisico,
        valor_executado=dados.valor_executado,
        observacao=dados.observacao,
        usuario_id=usuario.id
    )

    db.add(historico)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Não foi possível atualizar o progresso da obra"
        ) from None

    db.refresh(historico)

    return historico



# ==========================================
# GET - CONSULTAR HISTORICO DA OBRA
# ==========================================

@router.get(
    "/{obra_id}/historico",
    response_model=list[HistoricoProgressoResposta],
    status_code=status.HTTP_200_OK
)
def consultar_historico(
    obra_id: int,
    offset: int = Query(default=0, ge=0),
    limite: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Lista o historico de progresso de uma obra."""

    obra = db.get(Obra, obra_id)

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra nao encontrada"
        )

    consulta = (
        select(HistoricoProgresso)
        .where(HistoricoProgresso.obra_id == obra_id)
        .order_by(
            HistoricoProgresso.registrado_em.desc(),
            HistoricoProgresso.id.desc()
        )
        .offset(offset)
        .limit(limite)
    )

    historico = db.scalars(consulta).all()

    return historico



# ==========================================
# DELETE - EXCLUIR OBRA
# ==========================================

from app.core.dependencies import exigir_administrador


@router.delete(
    "/{obra_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None
)
def excluir_obra(
    obra_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_administrador)
):
    """Exclui uma obra cadastrada no sistema."""

    obra = db.scalar(
        select(Obra)
        .where(Obra.id == obra_id)
        .with_for_update()
    )

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra nao encontrada"
        )

    db.delete(obra)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Nao foi possivel excluir a obra"
        ) from None

    return None

