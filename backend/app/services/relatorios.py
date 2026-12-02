from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from app.services.dashboard import gerar_dashboard

from datetime import date
from decimal import Decimal
from io import BytesIO

from openpyxl import Workbook
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.obra import Obra
from app.models.categoria import Categoria
from app.models.municipio import Municipio
from app.models.orcamento import Orcamento
from app.models.cronograma import Cronograma

from app.services.cronograma import calcular_status_obra


def gerar_relatorio_obras(db: Session) -> BytesIO:
    """Gera um relatorio Excel com todas as obras."""

    hoje = date.today()

    consulta = (
        select(
            Obra,
            Categoria.nome,
            Municipio.nome,
            Municipio.uf,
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
            Orcamento,
            Orcamento.obra_id == Obra.id
        )
        .outerjoin(
            Cronograma,
            Cronograma.obra_id == Obra.id
        )
        .order_by(Obra.id)
    )

    registros = db.execute(consulta).all()

    workbook = Workbook()

    planilha = workbook.active
    planilha.title = "Obras"

    cabecalhos = [
        "Codigo",
        "Nome da obra",
        "Categoria",
        "Municipio",
        "UF",
        "Bairro",
        "Status",
        "Progresso fisico",
        "Valor previsto",
        "Valor executado",
        "Saldo restante",
        "Data de inicio",
        "Previsao de conclusao",
        "Conclusao real",
    ]

    planilha.append(cabecalhos)

    nomes_status = {
        "planejada": "Planejada",
        "andamento": "Em andamento",
        "atrasada": "Atrasada",
        "concluida": "Concluida",
    }

    for (
        obra,
        categoria,
        municipio,
        uf,
        orcamento,
        cronograma
    ) in registros:

        prazo = (
            cronograma.previsao_conclusao
            if cronograma else None
        )

        status_calculado = calcular_status_obra(
            obra.status,
            prazo,
            hoje
        )

        valor_previsto = (
            orcamento.valor_previsto
            if orcamento else None
        )

        valor_executado = (
            orcamento.valor_executado
            if orcamento else None
        )

        saldo = (
            valor_previsto - valor_executado
            if orcamento else None
        )

        planilha.append([
            obra.codigo,
            obra.nome,
            categoria,
            municipio,
            uf,
            obra.bairro,
            nomes_status[status_calculado],
            obra.progresso_fisico / Decimal("100"),
            valor_previsto,
            valor_executado,
            saldo,
            cronograma.data_inicio if cronograma else None,
            prazo,
            cronograma.data_conclusao_real if cronograma else None,
        ])

        linha = planilha.max_row

        # Impede que textos sejam interpretados como formulas.
        for celula in planilha[linha]:
            if isinstance(celula.value, str):
                celula.data_type = "s"

        # Formato percentual
        planilha.cell(linha, 8).number_format = "0.00%"

        # Formato monetario
        for coluna in range(9, 12):
            planilha.cell(
                linha, coluna
            ).number_format = '"R$" #,##0.00'

        # Formato das datas
        for coluna in range(12, 15):
            planilha.cell(
                linha, coluna
            ).number_format = "dd/mm/yyyy"


    # ==========================================
    # RELATORIO FINANCEIRO
    # ==========================================

    financeiro = workbook.create_sheet("Financeiro")

    financeiro.append([
        "Codigo",
        "Nome da obra",
        "Valor previsto",
        "Valor executado",
        "Saldo restante",
        "Execucao financeira",
    ])

    total_previsto = Decimal("0.00")
    total_executado = Decimal("0.00")

    for obra, categoria, municipio, uf, orcamento, cronograma in registros:

        previsto = None
        executado = None
        saldo = None
        percentual = None

        if orcamento is not None:

            previsto = orcamento.valor_previsto
            executado = orcamento.valor_executado
            saldo = previsto - executado

            total_previsto += previsto
            total_executado += executado

            if previsto > 0:
                percentual = executado / previsto

        financeiro.append([
            obra.codigo,
            obra.nome,
            previsto,
            executado,
            saldo,
            percentual,
        ])

        linha = financeiro.max_row

        for celula in financeiro[linha]:
            if isinstance(celula.value, str):
                celula.data_type = "s"

    percentual_total = None

    if total_previsto > 0:
        percentual_total = total_executado / total_previsto

    financeiro.append([
        "TOTAL",
        None,
        total_previsto,
        total_executado,
        total_previsto - total_executado,
        percentual_total,
    ])

    for linha in range(2, financeiro.max_row + 1):

        for coluna in range(3, 6):

            financeiro.cell(
                linha, coluna
            ).number_format = '"R$" #,##0.00'

        financeiro.cell(
            linha, 6
        ).number_format = "0.00%"


    # ==========================================
    # RELATORIO DE INDICADORES
    # ==========================================

    dashboard = gerar_dashboard(db)

    indicadores = workbook.create_sheet("Indicadores")

    indicadores.append(["Indicador", "Resultado"])

    linhas = [
        ("Total de obras", dashboard.obras.total_obras),
        ("Obras planejadas", dashboard.obras.planejadas),
        ("Obras em andamento", dashboard.obras.em_andamento),
        ("Obras atrasadas", dashboard.obras.atrasadas),
        ("Obras concluidas", dashboard.obras.concluidas),
        ("Progresso fisico medio", dashboard.obras.progresso_medio / 100),
        ("Investimento previsto", dashboard.financeiro.valor_previsto_total),
        ("Valor executado", dashboard.financeiro.valor_executado_total),
        ("Saldo restante", dashboard.financeiro.saldo_restante),
        (
            "Execucao financeira",
            dashboard.financeiro.percentual_executado / 100
            if dashboard.financeiro.percentual_executado is not None
            else None
        ),
        ("Obras com orcamento", dashboard.financeiro.obras_com_orcamento),
        ("Obras sem orcamento", dashboard.financeiro.obras_sem_orcamento),
        ("Obras acima do orcamento", dashboard.financeiro.obras_acima_orcamento),
    ]

    for linha in linhas:
        indicadores.append(linha)

    indicadores["B7"].number_format = "0.00%"
    indicadores["B11"].number_format = "0.00%"

    for linha in range(8, 11):
        indicadores.cell(
            linha, 2
        ).number_format = '"R$" #,##0.00'

    # Distribuicao por categoria

    indicadores.append([])
    indicadores.append(["Categoria", "Quantidade"])

    for categoria in dashboard.categorias:

        indicadores.append([
            categoria.categoria,
            categoria.quantidade
        ])

        indicadores.cell(
            indicadores.max_row, 1
        ).data_type = "s"


    # ==========================================
    # FORMATACAO PROFISSIONAL
    # ==========================================

    verde_escuro = "166534"
    verde_claro = "F0FDF4"
    branco = "FFFFFF"
    cinza = "D1D5DB"

    borda = Border(
        bottom=Side(style="thin", color=cinza)
    )

    for aba in workbook.worksheets:

        aba.freeze_panes = "A2"
        aba.sheet_view.showGridLines = False

        aba.sheet_properties.pageSetUpPr.fitToPage = True
        aba.page_setup.orientation = "landscape"
        aba.page_setup.fitToWidth = 1
        aba.page_setup.fitToHeight = 0

        # Formata o cabecalho principal
        for celula in aba[1]:

            celula.fill = PatternFill(
                fill_type="solid",
                fgColor=verde_escuro
            )

            celula.font = Font(
                bold=True,
                color=branco,
                size=11
            )

            celula.alignment = Alignment(
                horizontal="center",
                vertical="center"
            )

        aba.row_dimensions[1].height = 28

        # Linhas alternadas
        for linha in aba.iter_rows(min_row=2):

            for celula in linha:

                celula.border = borda

                celula.alignment = Alignment(
                    vertical="center"
                )

                if celula.row % 2 == 0:

                    celula.fill = PatternFill(
                        fill_type="solid",
                        fgColor=verde_claro
                    )

            aba.row_dimensions[linha[0].row].height = 22

        # Ajusta automaticamente a largura
        for coluna in aba.columns:

            maior_tamanho = max(
                (
                    len(str(celula.value))
                    if celula.value is not None
                    else 0
                )
                for celula in coluna
            )

            letra = get_column_letter(
                coluna[0].column
            )

            aba.column_dimensions[letra].width = min(
                max(maior_tamanho + 4, 18),
                60
            )

    # Filtros
    planilha.auto_filter.ref = planilha.dimensions

    financeiro.auto_filter.ref = (
        f"A1:F{financeiro.max_row - 1}"
    )

    # Cores dos status
    cores_status = {
        "Planejada": ("E5E7EB", "374151"),
        "Em andamento": ("DBEAFE", "1D4ED8"),
        "Atrasada": ("FEE2E2", "B91C1C"),
        "Concluida": ("DCFCE7", "166534"),
    }

    for linha in range(2, planilha.max_row + 1):

        celula = planilha.cell(linha, 7)

        if celula.value in cores_status:

            fundo, texto = cores_status[celula.value]

            celula.fill = PatternFill(
                fill_type="solid",
                fgColor=fundo
            )

            celula.font = Font(
                bold=True,
                color=texto
            )

    # Destaca saldos negativos
    for aba, coluna in [
        (planilha, 11),
        (financeiro, 5)
    ]:

        for linha in range(2, aba.max_row + 1):

            celula = aba.cell(linha, coluna)

            if celula.value is not None and celula.value < 0:

                celula.fill = PatternFill(
                    fill_type="solid",
                    fgColor="FEE2E2"
                )

                celula.font = Font(
                    bold=True,
                    color="B91C1C"
                )

    # Destaca os totais financeiros
    for celula in financeiro[financeiro.max_row]:

        negativo = (
            celula.column == 5
            and celula.value is not None
            and celula.value < 0
        )

        celula.fill = PatternFill(
            fill_type="solid",
            fgColor="B91C1C" if negativo else verde_escuro
        )

        celula.font = Font(
            bold=True,
            color=branco
        )

    # Cabecalho da distribuicao por categoria
    for linha in indicadores.iter_rows():

        if linha[0].value == "Categoria":

            for celula in linha:

                celula.fill = PatternFill(
                    fill_type="solid",
                    fgColor=verde_escuro
                )

                celula.font = Font(
                    bold=True,
                    color=branco
                )

    planilha.sheet_properties.tabColor = "2563EB"
    financeiro.sheet_properties.tabColor = "16A34A"
    indicadores.sheet_properties.tabColor = "9333EA"

    arquivo = BytesIO()

    workbook.save(arquivo)
    workbook.close()

    arquivo.seek(0)

    return arquivo
