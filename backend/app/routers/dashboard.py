
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import exigir_gestor
from app.models.usuario import Usuario

from app.schemas.dashboard import DashboardResposta
from app.services.dashboard import gerar_dashboard


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get(
    "",
    response_model=DashboardResposta
)
def consultar_dashboard(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):
    """Retorna os indicadores gerais do ObraFacil."""

    return gerar_dashboard(db)
