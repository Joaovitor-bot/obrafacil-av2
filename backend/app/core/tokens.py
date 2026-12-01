
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv


# Carrega as configurações privadas do backend
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

# Verifica as configurações de segurança
if not SECRET_KEY or len(SECRET_KEY) < 32:
    raise RuntimeError(
        "Configure uma SECRET_KEY forte no arquivo .env"
    )

if ALGORITHM != "HS256":
    raise RuntimeError(
        "Algoritmo JWT não suportado"
    )

if ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError(
        "O tempo de expiração deve ser positivo"
    )


def criar_token_acesso(usuario_id: int) -> str:
    """Gera um token JWT para um usuário autenticado."""

    agora = datetime.now(timezone.utc)

    dados = {
        "sub": str(usuario_id),
        "iat": agora,
        "exp": agora + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        ),
    }

    return jwt.encode(
        dados,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )


def obter_usuario_id(token: str) -> int | None:
    """Valida o token e retorna o ID do usuário."""

    try:
        dados = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["sub", "exp"]},
        )

        usuario_id = int(dados["sub"])

        return usuario_id if usuario_id > 0 else None

    except (jwt.InvalidTokenError, ValueError, TypeError, KeyError):
        return None
