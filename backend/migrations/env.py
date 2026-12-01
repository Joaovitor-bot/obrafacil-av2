
from logging.config import fileConfig

from alembic import context

# Importa nossa conexão com PostgreSQL
from app.database import Base, DATABASE_URL, engine

# Carrega os 11 modelos do ObraFácil
import app.models


config = context.config

# Configura os logs do Alembic
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Informa quais tabelas o Alembic deve reconhecer
target_metadata = Base.metadata


def run_migrations_offline():
    """Prepara migrações sem conexão ativa com o banco."""

    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    """Executa migrações usando a conexão PostgreSQL."""

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
