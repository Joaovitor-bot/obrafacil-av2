
from datetime import datetime
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import exigir_gestor

from app.models.usuario import Usuario
from app.models.relatorio import Relatorio

from app.services.relatorios_tipos import gerar_relatorio_tipo


router = APIRouter(
    prefix="/api/relatorios",
    tags=["Relatórios"]
)


@router.get("/tipos/{tipo}/excel")
def exportar_relatorio(
    tipo: Literal[
        "status",
        "financeiro",
        "prazos",
        "categoria"
    ],
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):

    arquivo = gerar_relatorio_tipo(db, tipo)

    data = datetime.now().strftime("%Y%m%d_%H%M%S")

    nome = (
        f"relatorio-{tipo}-{data}-"
        f"{uuid4().hex[:8]}.xlsx"
    )

    registro = Relatorio(
        usuario_id=usuario.id,
        tipo=tipo,
        formato="xlsx",
        nome_arquivo=nome
    )

    db.add(registro)
    db.commit()

    return Response(
        content=arquivo.getvalue(),
        media_type=(
            "application/vnd.openxmlformats-"
            "officedocument.spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition": (
                f'attachment; filename="{nome}"'
            ),
            "Cache-Control": "no-store"
        }
    )
