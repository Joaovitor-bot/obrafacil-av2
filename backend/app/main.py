
from fastapi import FastAPI

from app.routers.auth import router as auth_router


# Cria a aplicação principal
app = FastAPI(
    title="ObraFácil API",
    description="API de monitoramento de obras públicas municipais",
    version="2.0.0"
)


# Registra as rotas de autenticação
app.include_router(auth_router)


# Verifica se a API está funcionando
@app.get("/api/health", tags=["Sistema"])
def verificar_saude():
    return {
        "status": "ok",
        "projeto": "ObraFácil",
        "versao": "2.0.0",
        "mensagem": "API funcionando com sucesso!"
    }
