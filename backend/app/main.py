from fastapi import FastAPI

# Cria a aplicação ObraFácil
app = FastAPI(
    title="ObraFácil API",
    description="API de monitoramento de obras públicas municipais",
    version="2.0.0"
)


# Rota para verificar se a API está funcionando
@app.get("/api/health")
def verificar_saude():
    return {
        "status": "ok",
        "projeto": "ObraFácil",
        "versao": "2.0.0",
        "mensagem": "API funcionando com sucesso!"
    }
