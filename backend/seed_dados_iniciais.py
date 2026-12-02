
from sqlalchemy import select

from app.database import SessionLocal
from app.models.categoria import Categoria
from app.models.municipio import Municipio


def main():
    print("=== ObraFacil - Dados Iniciais ===")

    with SessionLocal() as db:

        # Categorias iniciais
        nomes_categorias = [
            "Educação",
            "Saúde",
            "Infraestrutura",
            "Saneamento",
        ]

        for nome in nomes_categorias:
            categoria = db.scalar(
                select(Categoria).where(
                    Categoria.nome == nome
                )
            )

            if categoria is None:
                categoria = Categoria(nome=nome)
                db.add(categoria)
                db.flush()

            print(
                f"Categoria: {categoria.nome} "
                f"| ID: {categoria.id}"
            )

        # Municipio inicial
        municipio = db.scalar(
            select(Municipio).where(
                Municipio.nome == "Recife",
                Municipio.uf == "PE"
            )
        )

        if municipio is None:
            municipio = Municipio(
                nome="Recife",
                uf="PE"
            )
            db.add(municipio)
            db.flush()

        print(
            f"Municipio: {municipio.nome}/{municipio.uf} "
            f"| ID: {municipio.id}"
        )

        # Confirma os cadastros no PostgreSQL
        db.commit()

    print("Dados iniciais cadastrados com sucesso!")


if __name__ == "__main__":
    main()
