
from getpass import getpass
import re

from sqlalchemy import select, or_
from sqlalchemy.exc import IntegrityError
from pwdlib import PasswordHash

from app.database import SessionLocal

from app.models.usuario import Usuario
from app.models.categoria import Categoria
from app.models.municipio import Municipio


password_hash = PasswordHash.recommended()


def criar_administrador(db):

    administrador = db.scalars(
        select(Usuario).where(
            Usuario.perfil == "administrador",
            Usuario.ativo.is_(True)
        )
    ).first()

    if administrador:
        print("[OK] Ja existe um administrador ativo.")
        return

    print("\n=== CADASTRO DO ADMINISTRADOR ===")

    nome = input("Nome completo: ").strip()

    email = input("E-mail: ").strip().lower()

    cpf = re.sub(
        r"\D",
        "",
        input("CPF de teste: ")
    )

    if not nome:
        raise ValueError("Informe o nome.")

    if not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+",
        email
    ):
        raise ValueError("E-mail invalido.")

    if len(cpf) != 11:
        raise ValueError(
            "O CPF deve possuir 11 digitos."
        )

    existente = db.scalars(
        select(Usuario).where(
            or_(
                Usuario.email == email,
                Usuario.cpf == cpf
            )
        )
    ).first()

    if existente:
        raise ValueError(
            "E-mail ou CPF ja cadastrado."
        )

    senha = getpass("Senha (minimo de 12 caracteres): ")
    confirmacao = getpass("Confirme a senha: ")

    if len(senha) < 12:
        raise ValueError("Senha muito curta.")

    if senha != confirmacao:
        raise ValueError("As senhas nao coincidem.")

    usuario = Usuario(
        nome=nome,
        email=email,
        cpf=cpf,
        senha_hash=password_hash.hash(senha),
        perfil="administrador",
        ativo=True
    )

    db.add(usuario)


def criar_categorias(db):

    categorias = [
        "Educacao",
        "Saude",
        "Infraestrutura",
        "Saneamento",
        "Mobilidade Urbana",
        "Habitacao",
        "Esporte e Lazer"
    ]

    for nome in categorias:

        existente = db.scalars(
            select(Categoria).where(
                Categoria.nome == nome
            )
        ).first()

        if not existente:
            db.add(Categoria(nome=nome))


def criar_municipios(db):

    municipios = [
        ("Recife", "PE"),
        ("Olinda", "PE"),
        ("Jaboatao dos Guararapes", "PE"),
        ("Paulista", "PE"),
        ("Camaragibe", "PE")
    ]

    for nome, uf in municipios:

        existente = db.scalars(
            select(Municipio).where(
                Municipio.nome == nome,
                Municipio.uf == uf
            )
        ).first()

        if not existente:
            db.add(
                Municipio(
                    nome=nome,
                    uf=uf
                )
            )


def inicializar():

    db = SessionLocal()

    try:

        print("\n================================")
        print("OBRAFACIL - INICIALIZACAO")
        print("================================")

        criar_administrador(db)

        criar_categorias(db)

        criar_municipios(db)

        db.commit()

        print("\n[OK] Administrador disponivel.")
        print("[OK] Categorias inicializadas.")
        print("[OK] Municipios inicializados.")

        print("\n================================")
        print("INICIALIZACAO CONCLUIDA!")
        print("================================")

    except ValueError as erro:

        db.rollback()

        print("\n[ERRO]", erro)

        raise SystemExit(1)

    except IntegrityError:

        db.rollback()

        print("\n[ERRO] Conflito nos dados cadastrados.")

        raise SystemExit(1)

    finally:

        db.close()


if __name__ == "__main__":
    inicializar()
