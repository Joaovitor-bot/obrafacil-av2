
from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
)

from PIL import Image, ImageOps

from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import exigir_gestor

from app.models.obra import Obra
from app.models.foto_obra import FotoObra


router = APIRouter(tags=["Fotografias"])

LIMITE_BYTES = 8 * 1024 * 1024


# ENVIAR OU SUBSTITUIR FOTOGRAFIA

@router.put("/api/obras/{obra_id}/foto")
async def enviar_foto(
    obra_id: int,
    request: Request,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_gestor)
):

    obra = db.get(Obra, obra_id)

    if obra is None:
        raise HTTPException(
            status_code=404,
            detail="Obra nao encontrada."
        )

    dados = bytearray()

    async for parte in request.stream():

        dados.extend(parte)

        if len(dados) > LIMITE_BYTES:
            raise HTTPException(
                status_code=413,
                detail="A imagem deve possuir ate 8 MB."
            )

    try:

        with Image.open(BytesIO(dados)) as imagem:

            if imagem.format not in (
                "JPEG", "PNG", "WEBP"
            ):
                raise ValueError("Formato invalido.")

            if imagem.width * imagem.height > 25000000:
                raise ValueError("Imagem muito grande.")

            imagem = ImageOps.exif_transpose(imagem)

            imagem = imagem.convert("RGB")

            imagem.thumbnail(
                (1600, 1200),
                Image.Resampling.LANCZOS
            )

            arquivo = BytesIO()

            imagem.save(
                arquivo,
                format="JPEG",
                quality=85,
                optimize=True
            )

            conteudo = arquivo.getvalue()

    except (
        OSError,
        ValueError,
        Image.DecompressionBombError
    ):

        raise HTTPException(
            status_code=422,
            detail="Envie uma imagem JPG, PNG ou WEBP valida."
        )

    foto = db.get(FotoObra, obra_id)

    if foto is None:

        foto = FotoObra(
            obra_id=obra_id,
            imagem=conteudo
        )

        db.add(foto)

    else:

        foto.imagem = conteudo

    db.commit()

    return {
        "mensagem": "Fotografia salva com sucesso!",
        "foto_url": f"/api/publico/obras/{obra_id}/foto"
    }


# CONSULTAR FOTOGRAFIA PUBLICA

@router.get("/api/publico/obras/{obra_id}/foto")
def consultar_foto(
    obra_id: int,
    db: Session = Depends(get_db)
):

    foto = db.get(FotoObra, obra_id)

    if foto is None:

        raise HTTPException(
            status_code=404,
            detail="Fotografia nao cadastrada."
        )

    return Response(
        content=foto.imagem,
        media_type="image/jpeg",
        headers={
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        }
    )


# REMOVER FOTOGRAFIA

@router.delete(
    "/api/obras/{obra_id}/foto",
    status_code=204
)
def remover_foto(
    obra_id: int,
    db: Session = Depends(get_db),
    usuario=Depends(exigir_gestor)
):

    foto = db.get(FotoObra, obra_id)

    if foto is not None:

        db.delete(foto)
        db.commit()

    return Response(status_code=204)
