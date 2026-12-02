
import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Search, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import axios from 'axios'

import '../styles/Obras.css'

const statusLabels = {
  planejada: 'Planejada',
  andamento: 'Em andamento',
  atrasada: 'Atrasada',
  concluida: 'Concluída',
}

function moeda(valor) {
  if (valor == null) return 'Não informado'

  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  })
}

function dataBR(data) {
  return data
    ? data.split('-').reverse().join('/')
    : 'Não informado'
}

function prazoObra(obra) {
  if (obra.status === 'concluida') {
    return 'Finalizada'
  }

  const prazo = obra.cronograma?.previsao_conclusao

  if (!prazo) return 'Sem cronograma'

  const hoje = new Date()

  const dataAtual = Date.UTC(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  )

  const dataPrazo = Date.parse(prazo + 'T00:00:00Z')

  const dias = Math.round(
    (dataPrazo - dataAtual) / 86400000
  )

  if (dias < 0) return `${Math.abs(dias)}d de atraso`
  if (dias === 0) return 'Vence hoje'

  return `${dias}d restantes`
}

export default function Obras() {
  const { token, sair } = useOutletContext()

  const [categorias, setCategorias] = useState([])
  const [municipios, setMunicipios] = useState([])

  const [resultado, setResultado] = useState({
    obras: [],
    total: 0,
  })

  const [consulta, setConsulta] = useState({
    busca: '',
    status: '',
    municipio_id: '',
    categoria_id: '',
    offset: 0,
    limite: 20,
  })

  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [erroFiltros, setErroFiltros] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      axios.get('/api/publico/categorias', {
        signal: controller.signal,
      }),
      axios.get('/api/publico/municipios', {
        signal: controller.signal,
      }),
    ])
      .then(([cat, mun]) => {
        setCategorias(cat.data)
        setMunicipios(mun.data)
      })
      .catch(error => {
        if (!axios.isCancel(error)) {
          setErroFiltros('Não foi possível carregar os filtros.')
        }
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const timer = setTimeout(() => {
      axios.get('/api/obras/consulta/listagem', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          busca: consulta.busca || undefined,
          status: consulta.status || undefined,
          municipio_id: consulta.municipio_id || undefined,
          categoria_id: consulta.categoria_id || undefined,
          offset: consulta.offset,
          limite: consulta.limite,
        },
        signal: controller.signal,
      })
        .then(({ data }) => {
          setResultado(data)
          setErro('')
        })
        .catch(error => {
          if (axios.isCancel(error)) return

          if ([401, 403].includes(error.response?.status)) {
            sair()
          } else {
            setErro('Não foi possível carregar as obras.')
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setCarregando(false)
          }
        })
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [consulta, token, sair])

  function alterarFiltro(campo, valor) {
    setCarregando(true)

    setConsulta(anterior => ({
      ...anterior,
      [campo]: valor,
      offset: 0,
    }))
  }

  function mudarPagina(offset) {
    setCarregando(true)

    setConsulta(anterior => ({
      ...anterior,
      offset,
    }))
  }

  const paginaAtual =
    Math.floor(consulta.offset / consulta.limite) + 1

  const totalPaginas = Math.max(
    1,
    Math.ceil(resultado.total / consulta.limite)
  )

  return (
    <section className="obras-page">
      <div className="admin-page-heading">
        <div>
          <h1>Obras Públicas</h1>

          <p>
            Consulte e acompanhe todas as obras cadastradas.
          </p>
        </div>

        <Link
          to="/gestao/obras/nova"
          className="admin-primary"
        >
          <Plus size={18} />
          Cadastrar obra
        </Link>
      </div>

      <div className="obras-filtros">
        <div className="obras-filtros-grid">
          <div className="obras-busca">
            <Search size={17} />

            <input
              type="search"
              placeholder="Buscar obra..."
              aria-label="Buscar obra"
              value={consulta.busca}
              maxLength={200}
              onChange={event =>
                alterarFiltro('busca', event.target.value)
              }
            />
          </div>

          <select
            aria-label="Filtrar por status"
            value={consulta.status}
            onChange={event =>
              alterarFiltro('status', event.target.value)
            }
          >
            <option value="">Todos os status</option>

            {Object.entries(statusLabels).map(([id, nome]) => (
              <option key={id} value={id}>{nome}</option>
            ))}
          </select>

          <select
            aria-label="Filtrar por município"
            value={consulta.municipio_id}
            onChange={event =>
              alterarFiltro('municipio_id', event.target.value)
            }
          >
            <option value="">Todos os municípios</option>

            {municipios.map(municipio => (
              <option key={municipio.id} value={municipio.id}>
                {municipio.nome} - {municipio.uf}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por categoria"
            value={consulta.categoria_id}
            onChange={event =>
              alterarFiltro('categoria_id', event.target.value)
            }
          >
            <option value="">Todas as categorias</option>

            {categorias.map(categoria => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
          </select>
        </div>

        <p className="obras-contagem" role="status">
          {carregando
            ? 'Carregando obras...'
            : `${resultado.total} obra(s) encontrada(s)`}
        </p>

        {erroFiltros && <p role="alert">{erroFiltros}</p>}
      </div>

      {erro && (
        <div className="obras-mensagem" role="alert">
          {erro}

          <button
            className="admin-secondary"
            onClick={() => mudarPagina(consulta.offset)}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!erro && (
        <div className="obras-tabela-container">
          <table className="obras-tabela">
            <thead>
              <tr>
                <th>Obra</th>
                <th>Localização</th>
                <th>Responsável</th>
                <th>Orçamento</th>
                <th>Status</th>
                <th>Prazo</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan={7} className="obras-vazio">
                    Carregando obras...
                  </td>
                </tr>
              ) : resultado.obras.length === 0 ? (
                <tr>
                  <td colSpan={7} className="obras-vazio">
                    Nenhuma obra encontrada.
                  </td>
                </tr>
              ) : resultado.obras.map(obra => (
                <tr key={obra.id}>
                  <td>
                    <strong>{obra.nome}</strong>

                    <small>
                      {obra.categoria} • {obra.codigo}
                    </small>
                  </td>

                  <td>
                    {obra.bairro || 'Não informado'}

                    <small>{obra.municipio} - {obra.uf}</small>
                  </td>

                  <td>
                    {obra.responsavel || 'Não informado'}
                  </td>

                  <td>
                    <strong>
                      {moeda(obra.orcamento?.valor_previsto)}
                    </strong>

                    <small>
                      Exec: {moeda(obra.orcamento?.valor_executado)}
                    </small>
                  </td>

                  <td>
                    <span className={`obra-status ${obra.status}`}>
                      {statusLabels[obra.status]}
                    </span>
                  </td>

                  <td>
                    {dataBR(obra.cronograma?.previsao_conclusao)}

                    <small className={
                      obra.status === 'atrasada'
                        ? 'obra-prazo-atrasado'
                        : ''
                    }>
                      {prazoObra(obra)}
                    </small>
                  </td>

                  <td>
                    <Link
                      className="obras-detalhes-btn"
                      to={`/gestao/obras/${obra.id}`}
                    >
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!erro && !carregando && (
        <div className="obras-paginacao">
          <span>
            Página {paginaAtual} de {totalPaginas}
          </span>

          <div>
            <button
              aria-label="Página anterior"
              disabled={consulta.offset === 0}
              onClick={() =>
                mudarPagina(
                  Math.max(0, consulta.offset - consulta.limite)
                )
              }
            >
              <ChevronLeft size={18} />
            </button>

            <button
              aria-label="Próxima página"
              disabled={paginaAtual >= totalPaginas}
              onClick={() =>
                mudarPagina(consulta.offset + consulta.limite)
              }
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
