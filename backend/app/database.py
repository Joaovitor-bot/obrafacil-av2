
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


# Localiza o arquivo .env dentro de backend/
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

# Lê o endereço do PostgreSQL
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL não encontrada no arquivo .env"
    )

# Configura a conexão com PostgreSQL
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Cria sessões para acessar o banco
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
)


# Classe base dos futuros modelos do banco
class Base(DeclarativeBase):
    pass
