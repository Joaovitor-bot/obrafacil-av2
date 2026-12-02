from sqlalchemy import select

from app.models.categoria import Categoria
from app.models.municipio import Municipio

from app.schemas.publico import CategoriaPublica, MunicipioPublico

from fastapi import HTTPException, Path
from app.schemas.publico import ObraPublicaResposta
from app.services.publico import buscar_obra_publica


from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.publico import ListaObrasPublicas
from app.services.publico import listar_obras_publicas


router = APIRouter(
    prefix="/api/publico",
    tags=["Portal Publico"]
)


@router.get(
    "/obras",
    response_model=ListaObrasPublicas
)
def consultar_obras_publicas(
    busca: str | None = Query(
        default=None,
        max_length=200
    ),
    categoria_id: int | None = Query(
        default=None,
        gt=0
    ),
    municipio_id: int | None = Query(
        default=None,
        gt=0
    ),
    status: Literal[
        "planejada",
        "andamento",
        "atrasada",
        "concluida"
    ] | None = None,
    destaque: bool | None = None,
    offset: int = Query(default=0, ge=0),
    limite: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Lista obras publicas sem exigir autenticacao."""

    return listar_obras_publicas(
        db=db,
        busca=busca,
        categoria_id=categoria_id,
        municipio_id=municipio_id,
        status=status,
        destaque=destaque,
        offset=offset,
        limite=limite
    )



@router.get(
    "/obras/{obra_id}",
    response_model=ObraPublicaResposta
)
def consultar_obra_publica(
    obra_id: int = Path(gt=0),
    db: Session = Depends(get_db)
):
    """Consulta os detalhes publicos de uma obra."""

    obra = buscar_obra_publica(db, obra_id)

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra nao encontrada"
        )

    return obra



@router.get(
    "/categorias",
    response_model=list[CategoriaPublica]
)
def consultar_categorias_publicas(
    db: Session = Depends(get_db)
):
    """Lista as categorias cadastradas."""

    consulta = select(Categoria).order_by(
        Categoria.nome
    )

    categorias = db.scalars(consulta).all()

    return [
        CategoriaPublica(
            id=categoria.id,
            nome=categoria.nome
        )
        for categoria in categorias
    ]


@router.get(
    "/municipios",
    response_model=list[MunicipioPublico]
)
def consultar_municipios_publicos(
    db: Session = Depends(get_db)
):
    """Lista os municipios cadastrados."""

    consulta = select(Municipio).order_by(
        Municipio.nome,
        Municipio.uf
    )

    municipios = db.scalars(consulta).all()

    return [
        MunicipioPublico(
            id=municipio.id,
            nome=municipio.nome,
            uf=municipio.uf
        )
        for municipio in municipios
    ]
