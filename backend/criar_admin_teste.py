from getpass import getpass
from sqlalchemy import select

import app.models

from app.database import SessionLocal
from app.models.usuario import Usuario
from app.core.security import gerar_hash_senha


def criar_administrador():

    with SessionLocal() as db:

        email = "admin.teste@exemplo.com"
        cpf = "11144477735"

        existente = db.scalar(
            select(Usuario).where(
                (Usuario.email == email) |
                (Usuario.cpf == cpf)
            )
        )

        if existente is not None:
            print("Email ou CPF ja cadastrado.")
            return

        senha = getpass("Digite a senha do administrador: ")
        confirmacao = getpass("Confirme a senha: ")

        if senha != confirmacao:
            print("As senhas nao coincidem.")
            return

        if len(senha) < 8:
            print("A senha deve ter pelo menos 8 caracteres.")
            return

        administrador = Usuario(
            nome="Administrador de Teste",
            email=email,
            cpf=cpf,
            senha_hash=gerar_hash_senha(senha),
            perfil="administrador",
            ativo=True
        )

        db.add(administrador)
        db.commit()
        db.refresh(administrador)

        print("Administrador criado com sucesso!")
        print("ID:", administrador.id)
        print("Email:", administrador.email)
        print("Perfil:", administrador.perfil)


if __name__ == "__main__":
    criar_administrador()

