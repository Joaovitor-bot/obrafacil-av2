
from getpass import getpass

from sqlalchemy import select

from app.database import SessionLocal
from app.models.usuario import Usuario
from app.core.security import gerar_hash_senha
from app.services.autenticacao import autenticar_usuario


# Dados ficticios para desenvolvimento
EMAIL = "gestor.teste@exemplo.com"
CPF = "52998224725"


def main():
    print("=== ObraFacil - Cadastro de Gestor ===")

    senha = getpass("Crie uma senha de teste: ")
    confirmacao = getpass("Confirme a senha: ")

    if senha != confirmacao:
        print("Erro: as senhas nao coincidem.")
        return

    if len(senha) < 12:
        print("Erro: utilize pelo menos 12 caracteres.")
        return

    with SessionLocal() as db:

        existente = db.scalar(
            select(Usuario.id).where(
                (Usuario.email == EMAIL) |
                (Usuario.cpf == CPF)
            )
        )

        if existente is not None:
            print("Gestor de teste ja cadastrado.")
            return

        gestor = Usuario(
            nome="Gestor de Teste",
            email=EMAIL,
            cpf=CPF,
            senha_hash=gerar_hash_senha(senha),
            perfil="gestor",
            ativo=True
        )

        db.add(gestor)
        db.commit()

        print("Gestor cadastrado com sucesso!")

        print(
            "Login com email:",
            autenticar_usuario(db, EMAIL, senha) is not None
        )

        print(
            "Login com CPF:",
            autenticar_usuario(db, CPF, senha) is not None
        )


if __name__ == "__main__":
    main()
