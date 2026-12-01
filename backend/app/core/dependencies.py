
from fastapi import Depends, HTTPException, status
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.usuario import Usuario
from app.core.tokens import obter_usuario_id


bearer_scheme = HTTPBearer(auto_error=False)


def obter_usuario_atual(
    credenciais: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
    db: Session = Depends(get_db),
) -> Usuario:
    """Identifica o usuário autenticado pelo JWT."""

    erro_autenticacao = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não autenticado ou sessão expirada",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credenciais is None:
        raise erro_autenticacao

    usuario_id = obter_usuario_id(
        credenciais.credentials
    )

    if usuario_id is None:
        raise erro_autenticacao

    usuario = db.get(Usuario, usuario_id)

    if usuario is None or not usuario.ativo:
        raise erro_autenticacao

    return usuario


def exigir_gestor(
    usuario: Usuario = Depends(obter_usuario_atual),
) -> Usuario:
    """Permite acesso a gestores e administradores."""

    if usuario.perfil not in ("gestor", "administrador"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não possui permissão para esta ação",
        )

    return usuario


def exigir_administrador(
    usuario: Usuario = Depends(obter_usuario_atual),
) -> Usuario:
    """Permite acesso somente a administradores."""

    if usuario.perfil != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso permitido apenas para administradores",
        )

    return usuario
