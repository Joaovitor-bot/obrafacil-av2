
import os
from pathlib import Path
from typing import Generator

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


# Localiza e carrega o arquivo .env
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

# Configuração da conexão
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL não encontrada no arquivo .env"
    )

# Cria o mecanismo de conexão com PostgreSQL
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Configura as sessões do banco
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
)


# Classe base dos modelos
class Base(DeclarativeBase):
    pass


# Disponibiliza uma sessão para as rotas FastAPI
def get_db() -> Generator[Session, None, None]:
    with SessionLocal() as db:
        yield db
