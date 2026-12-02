
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import {
  ChartColumn,
  Wallet,
  CalendarDays,
  Building2,
  Download,
  LoaderCircle,
  X,
} from 'lucide-react'

import axios from 'axios'

import '../styles/Relatorios.css'

const relatorios = [
  {
    id: 'status',
    titulo: 'Relatório de Status',
    descricao:
      'Resumo por status de todas as obras cadastradas.',
    Icon: ChartColumn,
    cor: 'azul',
  },
  {
    id: 'financeiro',
    titulo: 'Execução Financeira',
    descricao:
      'Comparativo entre orçamento previsto e executado.',
    Icon: Wallet,
    cor: 'verde',
  },
  {
    id: 'prazos',
    titulo: 'Análise de Prazos',
    descricao:
      'Obras com desvio de prazo e projeções.',
    Icon: CalendarDays,
    cor: 'amarelo',
  },
  {
    id: 'categoria',
    titulo: 'Por Categoria',
    descricao:
      'Distribuição de obras e investimentos por categoria.',
    Icon: Building2,
    cor: 'azul',
  },
]

export default function Relatorios() {
  const { token, sair } = useOutletContext()

  const [gerando, setGerando] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  async function gerarRelatorio(relatorio) {
    if (gerando) return

    setGerando(relatorio.id)
    setMensagem('')
    setErro('')

    try {
      const resposta = await axios.get(
        `/api/relatorios/tipos/${relatorio.id}/excel`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: 'blob',
          timeout: 60000,
        }
      )

      const blob = resposta.data

      if (!blob.type.includes('spreadsheetml')) {
        throw new Error('Formato de arquivo inválido.')
      }

      const url = URL.createObjectURL(blob)

      const disposition =
        resposta.headers['content-disposition'] || ''

      const nome =
        disposition.match(/filename="([^"]+)"/)?.[1]
        || `relatorio-${relatorio.id}.xlsx`

      const link = document.createElement('a')

      link.href = url
      link.download = nome

      document.body.appendChild(link)

      link.click()
      link.remove()

      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 1000)

      setMensagem(
        `${relatorio.titulo} gerado! Verifique seus downloads.`
      )

    } catch (error) {
      if (error.response?.status === 401) {
        sair()
        return
      }

      setErro(
        'Não foi possível gerar o relatório. Tente novamente.'
      )

    } finally {
      setGerando('')
    }
  }

  return (
    <section className="relatorios-page">
      <div className="admin-page-heading">
        <div>
          <h1>Relatórios</h1>

          <p>
            Análises e exportações dos dados de obras.
          </p>
        </div>

        
      </div>

      <div className="relatorios-grid">
        {relatorios.map(relatorio => {
          const Icon = relatorio.Icon

          return (
            <article
              className="relatorio-card"
              key={relatorio.id}
            >
              <div
                className={`relatorio-icon ${relatorio.cor}`}
              >
                <Icon size={30} strokeWidth={1.8} />
              </div>

              <h2>{relatorio.titulo}</h2>

              <p>{relatorio.descricao}</p>

              <button
                type="button"
                className={`relatorio-btn ${
                  gerando === relatorio.id
                    ? 'gerando'
                    : ''
                }`}
                disabled={Boolean(gerando)}
                onClick={() => gerarRelatorio(relatorio)}
              >
                {gerando === relatorio.id ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="relatorio-spinner"
                    />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Gerar relatório
                  </>
                )}
              </button>
            </article>
          )
        })}
      </div>

      {mensagem && (
        <div
          className="relatorio-toast sucesso"
          role="status"
        >
          <span>{mensagem}</span>

          <button
            onClick={() => setMensagem('')}
            aria-label="Fechar aviso"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {erro && (
        <div
          className="relatorio-toast erro"
          role="alert"
        >
          <span>{erro}</span>

          <button
            onClick={() => setErro('')}
            aria-label="Fechar aviso"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </section>
  )
}
