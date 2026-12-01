
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.usuario import Usuario
from app.schemas.auth import (
    LoginRequest,
    TokenResponse,
    UsuarioAtualResponse,
)
from app.services.autenticacao import autenticar_usuario
from app.core.tokens import criar_token_acesso
from app.core.dependencies import obter_usuario_atual


router = APIRouter(
    prefix="/api/auth",
    tags=["Autenticação"]
)


@router.post("/login", response_model=TokenResponse)
def realizar_login(
    dados: LoginRequest,
    db: Session = Depends(get_db)
):
    usuario = autenticar_usuario(
        db,
        dados.identificador,
        dados.senha
    )

    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail/CPF ou senha inválidos",
            headers={"WWW-Authenticate": "Bearer"}
        )

    token = criar_token_acesso(usuario.id)

    return TokenResponse(
        access_token=token,
        token_type="bearer"
    )


@router.get("/me", response_model=UsuarioAtualResponse)
def consultar_usuario_atual(
    usuario: Usuario = Depends(obter_usuario_atual)
):
    """Retorna os dados do gestor autenticado."""

    return usuario
