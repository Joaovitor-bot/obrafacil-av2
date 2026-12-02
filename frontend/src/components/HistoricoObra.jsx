
import { useEffect, useState } from 'react'
import { History, Clock } from 'lucide-react'
import axios from 'axios'

import '../styles/HistoricoObra.css'

const statusLabels = {
  planejada: 'Planejada',
  andamento: 'Em andamento',
  atrasada: 'Atrasada',
  concluida: 'Concluída',
}

const LIMITE = 20

function moeda(valor) {
  if (valor == null) return 'Não informado'

  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function dataBR(valor) {
  if (!valor) return 'Data não informada'

  const data = new Date(valor)

  if (Number.isNaN(data.getTime())) {
    return 'Data não informada'
  }

  return data.toLocaleString('pt-BR')
}

export default function HistoricoObra({
  obraId,
  token,
  sair,
}) {
  const [historico, setHistorico] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [offset, setOffset] = useState(0)
  const [revisao, setRevisao] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    axios.get(
      `/api/obras/${obraId}/historico`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          offset,
          limite: LIMITE,
        },
        signal: controller.signal,
        timeout: 15000,
      }
    )
      .then(({ data }) => {
        const registros = Array.isArray(data)
          ? data
          : data.historico

        if (!Array.isArray(registros)) {
          throw new Error('Formato de histórico inválido.')
        }

        setHistorico(registros)
        setErro('')
      })
      .catch(error => {
        if (axios.isCancel(error)) return

        if (error.response?.status === 401) {
          sair()
          return
        }

        setErro(
          'Não foi possível carregar o histórico.'
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCarregando(false)
        }
      })

    return () => controller.abort()

  }, [obraId, token, sair, offset, revisao])

  function mudarPagina(novoOffset) {
    setCarregando(true)
    setOffset(novoOffset)
  }

  return (
    <article className="historico-card">
      <div className="historico-heading">
        <History size={21} />

        <h2>Histórico de atualizações</h2>
      </div>

      {carregando ? (
        <p className="historico-empty" role="status">
          Carregando histórico...
        </p>
      ) : erro ? (
        <div className="historico-empty" role="alert">
          <p>{erro}</p>

          <button
            className="admin-secondary"
            onClick={() => {
              setCarregando(true)
              setRevisao(anterior => anterior + 1)
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : historico.length === 0 ? (
        <p className="historico-empty">
          Nenhuma atualização registrada nesta página.
        </p>
      ) : (
        <div className="historico-timeline">
          {historico.map((registro, index) => (
            <div
              className="historico-item"
              key={registro.id ?? index}
            >
              <div className={`historico-dot ${registro.status}`} />

              <div className="historico-content">
                <div className="historico-top">
                  <span className={`obra-status ${registro.status}`}>
                    {statusLabels[registro.status]
                      || registro.status}
                  </span>

                  <span className="historico-date">
                    <Clock size={13} />

                    {dataBR(registro.registrado_em)}
                  </span>
                </div>

                <div className="historico-values">
                  <div>
                    <small>Progresso físico</small>

                    <strong className="historico-blue">
                      {Number(registro.progresso_fisico)
                        .toLocaleString('pt-BR')}%
                    </strong>
                  </div>

                  <div>
                    <small>Valor executado</small>

                    <strong className="historico-green">
                      {moeda(registro.valor_executado)}
                    </strong>
                  </div>
                </div>

                <p className="historico-observacao">
                  {registro.observacao
                    || 'Nenhuma observação registrada.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!carregando && !erro && (
        <div className="historico-pagination">
          <button
            className="admin-secondary"
            disabled={offset === 0}
            onClick={() =>
              mudarPagina(Math.max(0, offset - LIMITE))
            }
          >
            Anterior
          </button>

          <span>
            Página {Math.floor(offset / LIMITE) + 1}
          </span>

          <button
            className="admin-secondary"
            disabled={historico.length < LIMITE}
            onClick={() => mudarPagina(offset + LIMITE)}
          >
            Próxima
          </button>
        </div>
      )}
    </article>
  )
}
