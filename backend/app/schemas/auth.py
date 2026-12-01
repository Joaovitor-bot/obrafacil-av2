
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class LoginRequest(BaseModel):
    """Dados recebidos no login."""

    identificador: str = Field(
        min_length=1,
        max_length=255,
        description="E-mail ou CPF do gestor"
    )

    senha: str = Field(
        min_length=1,
        description="Senha do gestor"
    )

    @field_validator("identificador")
    @classmethod
    def validar_identificador(cls, valor: str) -> str:
        valor = valor.strip()

        if not valor:
            raise ValueError("Informe seu e-mail ou CPF")

        return valor


class TokenResponse(BaseModel):
    """Resposta após login bem-sucedido."""

    access_token: str
    token_type: Literal["bearer"] = "bearer"


class UsuarioAtualResponse(BaseModel):
    """Dados públicos do gestor autenticado."""

    id: int
    nome: str
    email: str
    perfil: str

    model_config = {
        "from_attributes": True
    }
