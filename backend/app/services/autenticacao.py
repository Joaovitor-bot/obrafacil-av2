
from sqlalchemy.orm import Session

from app.core.security import verificar_senha
from app.models.usuario import Usuario
from app.services.usuarios import buscar_usuario_por_identificador


def autenticar_usuario(
    db: Session,
    identificador: str,
    senha: str
) -> Usuario | None:
    """
    Autentica um gestor usando e-mail ou CPF e senha.
    """

    # Procura o usuário no PostgreSQL
    usuario = buscar_usuario_por_identificador(
        db,
        identificador
    )

    # Nega acesso se o usuário não existir
    if usuario is None:
        return None

    # Nega acesso se a conta estiver desativada
    if not usuario.ativo:
        return None

    # Verifica a senha usando Argon2
    if not verificar_senha(
        senha,
        usuario.senha_hash
    ):
        return None

    # Retorna o usuário autenticado
    return usuario
