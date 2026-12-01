
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.usuario import Usuario


def buscar_usuario_por_identificador(
    db: Session,
    identificador: str
) -> Usuario | None:
    """Busca um usuário pelo e-mail ou CPF."""

    identificador = identificador.strip()

    if not identificador:
        return None

    # Consulta por e-mail
    if "@" in identificador:
        consulta = select(Usuario).where(
            func.lower(Usuario.email) == identificador.lower()
        )

    # Consulta por CPF
    else:
        cpf = identificador.replace(".", "").replace("-", "")

        if len(cpf) != 11 or not cpf.isdigit():
            return None

        consulta = select(Usuario).where(
            Usuario.cpf == cpf
        )

    return db.scalar(consulta)
