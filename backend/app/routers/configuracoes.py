
from typing import Literal
import re

from fastapi import APIRouter, Depends, HTTPException

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    ValidationError,
    field_validator,
)

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, DataError

from app.database import get_db
from app.core.dependencies import exigir_gestor

from app.models.usuario import Usuario
from app.models.secretaria import Secretaria
from app.models.responsavel import Responsavel
from app.models.empresa import Empresa
from app.models.categoria import Categoria
from app.models.municipio import Municipio


router = APIRouter(
    prefix="/api/configuracoes",
    tags=["Configurações"]
)


TipoCadastro = Literal[
    "secretarias",
    "responsaveis",
    "empresas",
    "categorias",
    "municipios"
]


# VALIDACAO DOS CADASTROS

class CadastroBase(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    nome: str = Field(
        min_length=1,
        max_length=100
    )


class SecretariaCadastro(CadastroBase):

    sigla: str = Field(
        min_length=1,
        max_length=10
    )


class ContatoCadastro(CadastroBase):

    email: str | None = Field(
        default=None,
        max_length=150
    )

    telefone: str | None = Field(
        default=None,
        max_length=20
    )


class ResponsavelCadastro(ContatoCadastro):

    cargo: str = Field(
        min_length=1,
        max_length=80
    )


class EmpresaCadastro(ContatoCadastro):

    cnpj: str

    @field_validator("cnpj")
    @classmethod
    def validar_cnpj(cls, valor):

        numero = re.sub(r"[.\-/\s]", "", valor)

        if not re.fullmatch(r"[0-9]{14}", numero):
            raise ValueError(
                "O CNPJ deve possuir 14 digitos."
            )

        return numero


class MunicipioCadastro(CadastroBase):

    uf: str = Field(
        min_length=2,
        max_length=2
    )

    @field_validator("uf")
    @classmethod
    def validar_uf(cls, valor):

        valor = valor.upper()

        estados = {
            "AC", "AL", "AP", "AM", "BA",
            "CE", "DF", "ES", "GO", "MA",
            "MT", "MS", "MG", "PA", "PB",
            "PR", "PE", "PI", "RJ", "RN",
            "RS", "RO", "RR", "SC", "SP",
            "SE", "TO"
        }

        if valor not in estados:
            raise ValueError("UF invalida.")

        return valor


CADASTROS = {
    "secretarias": (
        Secretaria,
        SecretariaCadastro
    ),

    "responsaveis": (
        Responsavel,
        ResponsavelCadastro
    ),

    "empresas": (
        Empresa,
        EmpresaCadastro
    ),

    "categorias": (
        Categoria,
        CadastroBase
    ),

    "municipios": (
        Municipio,
        MunicipioCadastro
    )
}


def serializar(registro, schema):

    return {
        "id": registro.id,
        **{
            campo: getattr(registro, campo)
            for campo in schema.model_fields
        }
    }


def validar_dados(schema, dados):

    try:
        return schema.model_validate(
            dados
        ).model_dump()

    except ValidationError as erro:

        mensagens = [
            f"{'.'.join(map(str, item['loc']))}: {item['msg']}"
            for item in erro.errors()
        ]

        raise HTTPException(
            status_code=422,
            detail=" | ".join(mensagens)
        )


def salvar_registro(db, registro):

    try:
        db.add(registro)
        db.commit()
        db.refresh(registro)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Cadastro duplicado ou conflito de dados."
        )

    except DataError:
        db.rollback()

        raise HTTPException(
            status_code=422,
            detail="Os dados excedem os limites permitidos."
        )


# LISTAR REGISTROS

@router.get("/{tipo}")
def listar_cadastros(
    tipo: TipoCadastro,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):

    modelo, schema = CADASTROS[tipo]

    registros = db.scalars(
        select(modelo).order_by(modelo.nome)
    ).all()

    return [
        serializar(registro, schema)
        for registro in registros
    ]


# CADASTRAR REGISTRO

@router.post("/{tipo}", status_code=201)
def criar_cadastro(
    tipo: TipoCadastro,
    dados: dict,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):

    modelo, schema = CADASTROS[tipo]

    valores = validar_dados(schema, dados)

    registro = modelo(**valores)

    salvar_registro(db, registro)

    return serializar(registro, schema)


# EDITAR REGISTRO

@router.put("/{tipo}/{registro_id}")
def atualizar_cadastro(
    tipo: TipoCadastro,
    registro_id: int,
    dados: dict,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(exigir_gestor)
):

    modelo, schema = CADASTROS[tipo]

    registro = db.get(modelo, registro_id)

    if registro is None:

        raise HTTPException(
            status_code=404,
            detail="Registro nao encontrado."
        )

    valores = validar_dados(schema, dados)

    for campo, valor in valores.items():
        setattr(registro, campo, valor)

    salvar_registro(db, registro)

    return serializar(registro, schema)
