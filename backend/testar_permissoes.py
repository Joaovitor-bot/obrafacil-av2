
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.core.dependencies import (
    exigir_administrador,
    exigir_gestor,
)
from app.core.tokens import criar_token_acesso
from app.database import SessionLocal
from app.models.usuario import Usuario


# Aplicação usada somente para testes
app_teste = FastAPI()


@app_teste.get("/teste/gestor")
def rota_gestor(
    usuario: Usuario = Depends(exigir_gestor)
):
    return {"mensagem": "Acesso autorizado"}


@app_teste.get("/teste/admin")
def rota_admin(
    usuario: Usuario = Depends(exigir_administrador)
):
    return {"mensagem": "Acesso autorizado"}


# Busca o gestor cadastrado anteriormente
with SessionLocal() as db:
    gestor = db.scalar(
        select(Usuario).where(
            Usuario.email == "gestor.teste@exemplo.com"
        )
    )

    if gestor is None or gestor.perfil != "gestor" or not gestor.ativo:
        raise RuntimeError(
            "Gestor de teste nao encontrado ou invalido"
        )

    token = criar_token_acesso(gestor.id)


# Simula requisicoes HTTP
headers = {"Authorization": f"Bearer {token}"}

with TestClient(app_teste) as client:
    sem_token = client.get("/teste/admin")

    acesso_gestor = client.get(
        "/teste/gestor",
        headers=headers
    )

    acesso_admin = client.get(
        "/teste/admin",
        headers=headers
    )


print("Sem token:", sem_token.status_code)
print("Gestor na rota de gestor:", acesso_gestor.status_code)
print("Gestor na rota de administrador:", acesso_admin.status_code)

assert sem_token.status_code == 401
assert acesso_gestor.status_code == 200
assert acesso_admin.status_code == 403

print("Permissoes funcionando corretamente!")
