
from datetime import date, timedelta
from decimal import Decimal
from io import BytesIO

from sqlalchemy import select

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE

from app.models.obra import Obra
from app.models.categoria import Categoria
from app.models.municipio import Municipio
from app.models.responsavel import Responsavel
from app.models.orcamento import Orcamento
from app.models.cronograma import Cronograma

from app.services.cronograma import calcular_status_obra


STATUS = {
    "planejada": "Planejada",
    "andamento": "Em andamento",
    "atrasada": "Atrasada",
    "concluida": "Concluída"
}

ZERO = Decimal("0")

FMT_MOEDA = '"R$" #,##0.00'
FMT_PERCENTUAL = "0.00%"
FMT_DATA = "dd/mm/yyyy"


def fracao(parte, total):
    return parte / total if total > 0 else None


def criar_aba(
    wb, nome, cabecalhos, linhas,
    formatos=None, total=None
):
    ws = wb.create_sheet(nome)

    ws.append(cabecalhos)

    for linha in linhas:
        ws.append(linha)

    ultima_linha = ws.max_row

    if total is not None:
        ws.append([])
        ws.append(total)

    for linha in ws.iter_rows():
        for celula in linha:

            # Impede formulas inseridas em campos de texto.
            if isinstance(celula.value, str):
                celula.data_type = "s"

            celula.font = Font(
                name="Calibri",
                size=11,
                color="1F2A37"
            )

            if celula.row == 1:
                celula.fill = PatternFill(
                    "solid",
                    fgColor="14375E"
                )

                celula.font = Font(
                    name="Calibri",
                    bold=True,
                    color="FFFFFF"
                )

            elif celula.row % 2 == 0:
                celula.fill = PatternFill(
                    "solid",
                    fgColor="F5F7FB"
                )

            if formatos and celula.row > 1:
                formato = formatos.get(celula.column)

                if formato:
                    celula.number_format = formato

            celula.alignment = Alignment(
                vertical="center"
            )

    if total is not None:
        for celula in ws[ws.max_row]:
            celula.font = Font(
                bold=True,
                color="14375E"
            )
            celula.fill = PatternFill(
                "solid",
                fgColor="E8F1FC"
            )

    for coluna in ws.columns:
        largura = max(
            len(str(celula.value or ""))
            for celula in coluna
        )

        ws.column_dimensions[
            get_column_letter(coluna[0].column)
        ].width = min(max(largura + 4, 15), 55)

    ws.row_dimensions[1].height = 25
    ws.freeze_panes = "A2"

    ws.auto_filter.ref = (
        f"A1:{get_column_letter(ws.max_column)}"
        f"{ultima_linha}"
    )

    ws.sheet_view.showGridLines = False


def texto(valor):
    if valor is None:
        return ""

    return ILLEGAL_CHARACTERS_RE.sub(
        "", str(valor)
    )


def consultar_obras(db):
    hoje = date.today()

    consulta = (
        select(
            Obra,
            Categoria.nome,
            Municipio.nome,
            Responsavel.nome,
            Orcamento,
            Cronograma
        )
        .select_from(Obra)
        .join(
            Categoria,
            Categoria.id == Obra.categoria_id
        )
        .join(
            Municipio,
            Municipio.id == Obra.municipio_id
        )
        .outerjoin(
            Responsavel,
            Responsavel.id == Obra.responsavel_id
        )
        .outerjoin(
            Orcamento,
            Orcamento.obra_id == Obra.id
        )
        .outerjoin(
            Cronograma,
            Cronograma.obra_id == Obra.id
        )
        .order_by(Obra.id)
    )

    obras = []

    for obra, categoria, municipio, responsavel, orc, crono in (
        db.execute(consulta).all()
    ):
        prazo = (
            crono.previsao_conclusao
            if crono else None
        )

        obras.append({
            "codigo": texto(obra.codigo),
            "nome": texto(obra.nome),
            "categoria": texto(categoria),
            "municipio": texto(municipio),
            "responsavel": texto(responsavel),

            "status": calcular_status_obra(
                obra.status, prazo, hoje
            ),

            "progresso": obra.progresso_fisico,

            "previsto": (
                orc.valor_previsto if orc else ZERO
            ),

            "executado": (
                orc.valor_executado if orc else ZERO
            ),

            "tem_orcamento": orc is not None,

            "inicio": crono.data_inicio if crono else None,
            "prazo": prazo,

            "conclusao": (
                crono.data_conclusao_real
                if crono else None
            )
        })

    return obras


def somar(obras, campo):
    return sum(
        (obra[campo] for obra in obras),
        ZERO
    )


def montar_status(wb, obras):

    linhas = []

    for status, rotulo in STATUS.items():

        grupo = [
            obra for obra in obras
            if obra["status"] == status
        ]

        previsto = somar(grupo, "previsto")
        executado = somar(grupo, "executado")

        linhas.append([
            rotulo,
            len(grupo),
            previsto,
            executado,
            fracao(executado, previsto)
        ])

    previsto = somar(obras, "previsto")
    executado = somar(obras, "executado")

    criar_aba(
        wb,
        "Resumo por status",
        [
            "Status", "Nº de obras",
            "Orçamento previsto", "Valor executado",
            "% executado"
        ],
        linhas,
        formatos={
            3: FMT_MOEDA,
            4: FMT_MOEDA,
            5: FMT_PERCENTUAL
        },
        total=[
            "TOTAL", len(obras),
            previsto, executado,
            fracao(executado, previsto)
        ]
    )

    criar_aba(
        wb,
        "Obras",
        [
            "Código", "Obra", "Categoria",
            "Status", "Município", "Responsável",
            "Progresso físico", "Orçamento previsto"
        ],
        [
            [
                o["codigo"], o["nome"], o["categoria"],
                STATUS[o["status"]], o["municipio"],
                o["responsavel"], o["progresso"] / 100,
                o["previsto"] if o["tem_orcamento"] else None
            ]
            for o in obras
        ],
        formatos={
            7: FMT_PERCENTUAL,
            8: FMT_MOEDA
        }
    )


def montar_financeiro(wb, obras):

    linhas = []

    for o in obras:

        previsto = o["previsto"]
        executado = o["executado"]

        if not o["tem_orcamento"]:
            situacao = "Sem orçamento"
        elif executado > previsto:
            situacao = "Acima do orçamento"
        else:
            situacao = "Dentro do orçamento"

        linhas.append([
            o["codigo"],
            o["nome"],
            o["categoria"],
            STATUS[o["status"]],

            previsto if o["tem_orcamento"] else None,
            executado if o["tem_orcamento"] else None,

            previsto - executado
            if o["tem_orcamento"] else None,

            fracao(executado, previsto),
            situacao
        ])

    previsto = somar(obras, "previsto")
    executado = somar(obras, "executado")

    criar_aba(
        wb,
        "Execução financeira",
        [
            "Código", "Obra", "Categoria", "Status",
            "Orçamento previsto", "Valor executado",
            "Saldo", "% executado", "Situação"
        ],
        linhas,
        formatos={
            5: FMT_MOEDA,
            6: FMT_MOEDA,
            7: FMT_MOEDA,
            8: FMT_PERCENTUAL
        },
        total=[
            "TOTAL", "", "", "",
            previsto, executado,
            previsto - executado,
            fracao(executado, previsto), ""
        ]
    )


def montar_prazos(wb, obras):

    hoje = date.today()

    linhas = []

    for o in obras:

        prazo = o["prazo"]
        inicio = o["inicio"]

        dias = None
        projecao = None
        desvio = None

        if o["status"] == "concluida":
            situacao = "Concluída"

        elif prazo is None:
            situacao = "Sem cronograma"

        else:
            dias = (prazo - hoje).days

            if dias < 0:
                situacao = "Atrasada"

            elif dias <= 15 and o["progresso"] < 80:
                situacao = "Em risco"

            elif o["status"] == "planejada":
                situacao = "Ainda não iniciada"

            else:
                situacao = "No prazo"

            if (
                inicio
                and inicio < hoje
                and 0 < o["progresso"] < 100
                and o["status"] in ("andamento", "atrasada")
            ):
                decorridos = (hoje - inicio).days

                duracao = round(
                    Decimal(decorridos) * 100
                    / o["progresso"]
                )

                try:
                    projecao = inicio + timedelta(
                        days=duracao
                    )
                    desvio = (projecao - prazo).days

                except OverflowError:
                    projecao = None
                    desvio = None

        linhas.append([
            o["codigo"],
            o["nome"],
            o["responsavel"],
            inicio,
            prazo,
            o["conclusao"],
            STATUS[o["status"]],
            dias,
            situacao,
            o["progresso"] / 100,
            projecao,
            desvio
        ])

    criar_aba(
        wb,
        "Análise de prazos",
        [
            "Código", "Obra", "Responsável",
            "Início", "Previsão de conclusão",
            "Conclusão real", "Status",
            "Dias restantes", "Situação do prazo",
            "Progresso físico", "Projeção de término",
            "Desvio projetado (dias)"
        ],
        linhas,
        formatos={
            4: FMT_DATA,
            5: FMT_DATA,
            6: FMT_DATA,
            10: FMT_PERCENTUAL,
            11: FMT_DATA
        }
    )


def montar_categoria(wb, obras):

    categorias = sorted({
        obra["categoria"] for obra in obras
    })

    total_previsto = somar(obras, "previsto")
    total_executado = somar(obras, "executado")

    linhas = []

    for categoria in categorias:

        grupo = [
            obra for obra in obras
            if obra["categoria"] == categoria
        ]

        previsto = somar(grupo, "previsto")
        executado = somar(grupo, "executado")

        linhas.append([
            categoria,
            len(grupo),
            previsto,
            executado,
            fracao(executado, previsto),
            fracao(previsto, total_previsto)
        ])

    linhas.sort(
        key=lambda linha: linha[2],
        reverse=True
    )

    criar_aba(
        wb,
        "Por categoria",
        [
            "Categoria", "Nº de obras",
            "Orçamento previsto", "Valor executado",
            "% executado", "% do investimento total"
        ],
        linhas,
        formatos={
            3: FMT_MOEDA,
            4: FMT_MOEDA,
            5: FMT_PERCENTUAL,
            6: FMT_PERCENTUAL
        },
        total=[
            "TOTAL",
            len(obras),
            total_previsto,
            total_executado,
            fracao(total_executado, total_previsto),
            fracao(total_previsto, total_previsto)
        ]
    )


def gerar_relatorio_tipo(db, tipo):

    obras = consultar_obras(db)

    wb = Workbook()
    wb.remove(wb.active)

    funcoes = {
        "status": montar_status,
        "financeiro": montar_financeiro,
        "prazos": montar_prazos,
        "categoria": montar_categoria
    }

    funcoes[tipo](wb, obras)

    arquivo = BytesIO()

    wb.save(arquivo)
    arquivo.seek(0)

    return arquivo
