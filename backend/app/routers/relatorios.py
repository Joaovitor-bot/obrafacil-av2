
from datetime import datetime
from uuid import uuid4

from fastapi import APIRouter, Depends, Response, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db
from app.core.dependencies import exigir_gestor

from app.models.usuario import Usuario
from app.models.relatorio import Relatorio

from app.services.relatorios import gerar_relatorio_obras


router = APIRouter(
    prefix="/api/relatorios",
    tags=["Relatorios"]
)


@router.get(
    "/obras/excel",
    response_class=Response
)
def baixar_relatorio_obras(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Gera, registra e disponibiliza o relatorio Excel."""

    with gerar_relatorio_obras(db) as arquivo:
        conteudo = arquivo.getvalue()

    data_hora = datetime.now().strftime("%Y%m%d_%H%M%S")
    identificador = uuid4().hex[:8]

    nome_arquivo = (
        f"ObraFacil_Relatorio_{data_hora}_{identificador}.xlsx"
    )

    # Registra a geracao do relatorio
    relatorio = Relatorio(
        usuario_id=usuario.id,
        tipo="obras",
        formato="xlsx",
        nome_arquivo=nome_arquivo
    )

    try:
        db.add(relatorio)
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Nao foi possivel registrar o relatorio"
        )

    return Response(
        content=conteudo,
        media_type=(
            "application/vnd.openxmlformats-"
            "officedocument.spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition": (
                f'attachment; filename="{nome_arquivo}"'
            ),
            "Cache-Control": "no-store"
        }
    )
