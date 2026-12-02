from app.routers.publico import router as publico_router
from app.routers.relatorios import router as relatorios_router

from fastapi import FastAPI

from app.routers.auth import router as auth_router
from app.routers.obras import router as obras_router
from app.routers.dashboard import router as dashboard_router


app = FastAPI(
    title="ObraFácil API",
    description="API de monitoramento de obras públicas municipais",
    version="2.0.0"
)


# Rotas de autenticação
app.include_router(auth_router)

# Rotas de obras
app.include_router(obras_router)

app.include_router(dashboard_router)
app.include_router(relatorios_router)
app.include_router(publico_router)


@app.get("/api/health", tags=["Sistema"])
def verificar_saude():
    return {
        "status": "ok",
        "projeto": "ObraFácil",
        "versao": "2.0.0",
        "mensagem": "API funcionando com sucesso!"
    }
