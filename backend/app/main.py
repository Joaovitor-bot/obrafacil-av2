
from fastapi import FastAPI

# Importação dos routers
from app.routers.auth import router as auth_router
from app.routers.obras import router as obras_router
from app.routers.dashboard import router as dashboard_router
from app.routers.relatorios import router as relatorios_router
from app.routers.relatorios_tipos import router as relatorios_tipos_router
from app.routers.publico import router as publico_router
from app.routers.configuracoes import router as configuracoes_router
from app.routers.fotos import router as fotos_router


# Configuração da aplicação
app = FastAPI(
    title="ObraFácil API",
    description="API de monitoramento de obras públicas municipais",
    version="2.0.0"
)


# Registro dos routers
app.include_router(auth_router)
app.include_router(obras_router)
app.include_router(dashboard_router)
app.include_router(relatorios_router)
app.include_router(relatorios_tipos_router)
app.include_router(publico_router)
app.include_router(configuracoes_router)
app.include_router(fotos_router)



# Verificação de funcionamento da API
@app.get("/api/health", tags=["Sistema"])
def verificar_saude():
    return {
        "status": "ok",
        "projeto": "ObraFácil",
        "versao": "2.0.0",
        "mensagem": "API funcionando com sucesso!"
    }
