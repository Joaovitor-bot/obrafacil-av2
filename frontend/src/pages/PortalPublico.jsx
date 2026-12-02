
import { useEffect, useRef, useState } from 'react'

import {
  House,
  Search,
  MapPin,
  X,
  ArrowRight,
  CalendarDays,
  Wallet,
  SlidersHorizontal,
  Building2,
} from 'lucide-react'

import axios from 'axios'

import { FotoPublica } from '../components/FotoObra'

import '../styles/PortalPublico.css'

const statusLabels = {
  andamento: 'Em andamento',
  atrasada: 'Atrasada',
  concluida: 'Concluída',
  planejada: 'Planejada',
}

const filtrosIniciais = {
  busca: '',
  municipio_id: '',
  categoria_id: '',
  status: '',
  offset: 0,
}

const LIMITE = 12

// FORMATACAO DOS DADOS

function moeda(valor) {
  if (valor == null) return 'Não informado'

  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function percentual(valor) {
  if (valor == null) return 'N/D'

  return Number(valor).toLocaleString('pt-BR', {
    maximumFractionDigits: 2,
  }) + '%'
}

function dataBR(valor) {
  return valor
    ? valor.slice(0, 10).split('-').reverse().join('/')
    : 'Não informado'
}

function localizacao(obra) {
  return [
    obra.bairro,
    obra.municipio,
    obra.uf,
  ].filter(Boolean).join(', ')
}

// STATUS DA OBRA

function Status({ status }) {
  return (
    <span className={`pp-badge pp-badge-${status}`}>
      {statusLabels[status] || status}
    </span>
  )
}

// BARRA DE PROGRESSO

function Progresso({
  valor,
  status,
  titulo = 'Progresso físico',
}) {
  const progresso = Math.max(
    0,
    Math.min(100, Number(valor) || 0)
  )

  return (
    <>
      <div className="pp-progress-row">
        <span>{titulo}</span>

        <strong>{percentual(valor)}</strong>
      </div>

      <div
        className="pp-bar"
        role="progressbar"
        aria-label={titulo}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          valor == null ? undefined : progresso
        }
        aria-valuetext={percentual(valor)}
      >
        <div
          className={`pp-fill-${status}`}
          style={{
            width: `${progresso}%`,
          }}
        />
      </div>
    </>
  )
}

// CARTAO DA OBRA

function CardObra({ obra, abrir }) {
  return (
    <article className="pp-card">
      <div className="pp-card-top">
        <span className="pp-tag">
          {obra.categoria}
        </span>

        <Status status={obra.status} />
      </div>

      <h3>{obra.nome}</h3>

      <div className="pp-location">
        <MapPin size={16} />

        <span>{localizacao(obra)}</span>
      </div>

      <Progresso
        valor={obra.progresso_fisico}
        status={obra.status}
      />

      <div className="pp-card-meta">
        <div>
          <CalendarDays size={19} />

          <small>Previsão de conclusão</small>

          <strong>
            {dataBR(
              obra.cronograma?.previsao_conclusao
            )}
          </strong>
        </div>

        <div>
          <Wallet size={19} />

          <small>Orçamento previsto</small>

          <strong>
            {moeda(
              obra.orcamento?.valor_previsto
            )}
          </strong>
        </div>
      </div>

      <button
        type="button"
        className="pp-detail-btn"
        onClick={() => abrir(obra)}
      >
        Ver detalhes

        <ArrowRight size={17} />
      </button>
    </article>
  )
}

// INFORMACOES DOS DETALHES

function Informacao({ titulo, valor }) {
  return (
    <div>
      <dt>{titulo}</dt>

      <dd>{valor || 'Não informado'}</dd>
    </div>
  )
}

// PORTAL PUBLICO

export default function PortalPublico() {
  const modal = useRef(null)

  const [selecionada, setSelecionada] = useState(null)

  const [busca, setBusca] = useState('')

  const [filtros, setFiltros] = useState(
    filtrosIniciais
  )

  const [municipios, setMunicipios] = useState([])
  const [categorias, setCategorias] = useState([])
  const [destaques, setDestaques] = useState([])

  const [resultado, setResultado] = useState({
    total: 0,
    obras: [],
  })

  const [carregando, setCarregando] = useState(true)

  const [erro, setErro] = useState('')
  const [erroOpcoes, setErroOpcoes] = useState('')

  const [revisao, setRevisao] = useState(0)

  const filtrando = Boolean(
    filtros.busca ||
    filtros.municipio_id ||
    filtros.categoria_id ||
    filtros.status
  )

  // TITULO DA PAGINA

  useEffect(() => {
    const tituloAnterior = document.title

    document.title =
      'ObraFácil | Consulta pública de obras'

    return () => {
      document.title = tituloAnterior
    }
  }, [])

  // CARREGAR FILTROS E DESTAQUES

  useEffect(() => {
    const controller = new AbortController()

    const config = {
      signal: controller.signal,
      timeout: 15000,
    }

    Promise.all([
      axios.get(
        '/api/publico/municipios',
        config
      ),

      axios.get(
        '/api/publico/categorias',
        config
      ),
    ])
      .then(([mun, cat]) => {
        setMunicipios(mun.data)

        setCategorias(cat.data)

        setErroOpcoes('')
      })
      .catch(error => {
        if (!axios.isCancel(error)) {
          setErroOpcoes(
            'Não foi possível carregar as opções dos filtros.'
          )
        }
      })

    axios.get('/api/publico/obras', {
      ...config,

      params: {
        destaque: true,
        limite: 3,
      },
    })
      .then(({ data }) => {
        setDestaques(data.obras)
      })
      .catch(error => {
        if (!axios.isCancel(error)) {
          setDestaques([])
        }
      })

    return () => controller.abort()
  }, [])

  // CONSULTA PUBLICA DE OBRAS

  useEffect(() => {
    const controller = new AbortController()

    axios.get('/api/publico/obras', {
      params: {
        busca: filtros.busca || undefined,

        municipio_id:
          filtros.municipio_id || undefined,

        categoria_id:
          filtros.categoria_id || undefined,

        status: filtros.status || undefined,

        offset: filtros.offset,

        limite: LIMITE,
      },

      signal: controller.signal,

      timeout: 15000,
    })
      .then(({ data }) => {
        setResultado(data)

        setErro('')
      })
      .catch(error => {
        if (!axios.isCancel(error)) {
          setErro(
            'Não foi possível carregar as obras.'
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCarregando(false)
        }
      })

    return () => controller.abort()

  }, [filtros, revisao])

  // ABERTURA DO MODAL

  useEffect(() => {
    if (
      selecionada &&
      modal.current &&
      !modal.current.open
    ) {
      modal.current.showModal()
    }
  }, [selecionada])

  // BLOQUEAR ROLAGEM DA PAGINA COM MODAL ABERTO

  useEffect(() => {
    if (!selecionada) return

    const overflowAnterior =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow =
        overflowAnterior
    }
  }, [selecionada])

  // PESQUISA

  function pesquisar(event) {
    event.preventDefault()

    setCarregando(true)

    setFiltros(anterior => ({
      ...anterior,

      busca: busca.trim(),

      offset: 0,
    }))
  }

  // FILTROS

  function filtrar(campo, valor) {
    setCarregando(true)

    setFiltros(anterior => ({
      ...anterior,

      [campo]: valor,

      offset: 0,
    }))
  }

  function limpar() {
    setBusca('')

    setCarregando(true)

    setFiltros({
      ...filtrosIniciais,
    })
  }

  // PAGINACAO

  function mudarPagina(offset) {
    setCarregando(true)

    setFiltros(anterior => ({
      ...anterior,
      offset,
    }))
  }

  function tentarNovamente() {
    setErro('')

    setCarregando(true)

    setRevisao(anterior => anterior + 1)
  }

  const paginaAtual =
    Math.floor(filtros.offset / LIMITE) + 1

  const totalPaginas = Math.max(
    1,
    Math.ceil(resultado.total / LIMITE)
  )

  return (
    <div className="portal-publico">

      {/* CABECALHO */}

      <header
        className="pp-top"
        id="inicio"
      >
        <div className="pp-wrap">

          <nav
            className="pp-nav"
            aria-label="Navegação pública"
          >
            <a
              href="#inicio"
              className="pp-brand"
            >
              <span className="pp-brand-icon">
                <House size={25} />
              </span>

              <strong>ObraFácil</strong>
            </a>

            <div className="pp-links">
              <a href="#transparencia">
                Transparência
              </a>
            </div>
          </nav>

          {/* APRESENTACAO */}

          <section className="pp-hero">
            <span className="pp-hero-label">
              PORTAL DE TRANSPARÊNCIA
            </span>

            <h1>
              Consulte as obras públicas
              do seu município
            </h1>

            <p>
              Acompanhe investimentos, prazos
              e o andamento das obras públicas
              de forma simples e transparente.
            </p>

            <form
              className="pp-search"
              onSubmit={pesquisar}
              role="search"
            >
              <div className="pp-search-field">
                <Search size={20} />

                <input
                  type="search"
                  value={busca}
                  maxLength={200}
                  onChange={event =>
                    setBusca(event.target.value)
                  }
                  placeholder="Nome ou código da obra..."
                  aria-label="Buscar obra"
                />
              </div>

              <button type="submit">
                Pesquisar
              </button>
            </form>
          </section>

        </div>
      </header>

      {/* CONTEUDO PUBLICO */}

      <main className="pp-wrap pp-content">

        {/* FILTROS */}

        <div className="pp-filters">
          <span className="pp-filter-label">
            <SlidersHorizontal size={18} />

            Filtrar por:
          </span>

          <select
            aria-label="Município"
            value={filtros.municipio_id}
            onChange={event =>
              filtrar(
                'municipio_id',
                event.target.value
              )
            }
          >
            <option value="">
              Município
            </option>

            {municipios.map(item => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.nome} - {item.uf}
              </option>
            ))}
          </select>

          <select
            aria-label="Status"
            value={filtros.status}
            onChange={event =>
              filtrar(
                'status',
                event.target.value
              )
            }
          >
            <option value="">
              Status
            </option>

            {Object.entries(statusLabels).map(
              ([valor, nome]) => (
                <option
                  key={valor}
                  value={valor}
                >
                  {nome}
                </option>
              )
            )}
          </select>

          <select
            aria-label="Categoria"
            value={filtros.categoria_id}
            onChange={event =>
              filtrar(
                'categoria_id',
                event.target.value
              )
            }
          >
            <option value="">
              Categoria
            </option>

            {categorias.map(item => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.nome}
              </option>
            ))}
          </select>

          {(filtrando || busca) && (
            <button
              type="button"
              onClick={limpar}
            >
              <X size={15} />

              Limpar filtros
            </button>
          )}
        </div>

        {erroOpcoes && (
          <p
            className="pp-empty"
            role="alert"
          >
            {erroOpcoes}
          </p>
        )}

        {/* OBRAS EM DESTAQUE */}

        {!filtrando &&
          destaques.length > 0 && (
            <section className="pp-block">
              <div className="pp-section-heading">
                <div>
                  <h2>Obras em destaque</h2>

                  <p>
                    Acompanhe as obras destacadas
                    pela gestão municipal.
                  </p>
                </div>
              </div>

              <div className="pp-grid">
                {destaques.map(obra => (
                  <CardObra
                    key={obra.id}
                    obra={obra}
                    abrir={setSelecionada}
                  />
                ))}
              </div>
            </section>
          )}

        {/* LISTAGEM DAS OBRAS */}

        <section className="pp-block">
          <div className="pp-section-heading">
            <div>
              <h2>
                {filtrando
                  ? 'Resultados da pesquisa'
                  : 'Todas as obras'}
              </h2>

              <p>
                Consulte as informações de cada obra.
              </p>
            </div>

            {!carregando && !erro && (
              <span
                className="pp-total"
                role="status"
              >
                {resultado.total} obra(s)
              </span>
            )}
          </div>

          {carregando ? (
            <div
              className="pp-empty"
              role="status"
            >
              <div className="pp-spinner" />

              <p>Carregando obras...</p>
            </div>

          ) : erro ? (
            <div
              className="pp-empty"
              role="alert"
            >
              <p>{erro}</p>

              <button
                type="button"
                className="pp-detail-btn"
                onClick={tentarNovamente}
              >
                Tentar novamente
              </button>
            </div>

          ) : resultado.obras.length === 0 ? (
            <div className="pp-empty">
              <Building2 size={40} />

              <h3>Nenhuma obra encontrada</h3>

              <p>
                Tente outro termo de pesquisa
                ou limpe os filtros.
              </p>

              {filtrando && (
                <button
                  type="button"
                  className="pp-detail-btn"
                  onClick={limpar}
                >
                  Limpar filtros
                </button>
              )}
            </div>

          ) : (
            <div className="pp-grid">
              {resultado.obras.map(obra => (
                <CardObra
                  key={obra.id}
                  obra={obra}
                  abrir={setSelecionada}
                />
              ))}
            </div>
          )}

          {/* PAGINACAO */}

          {!carregando &&
            !erro &&
            totalPaginas > 1 && (
              <div className="pp-pagination">
                <button
                  type="button"
                  disabled={filtros.offset === 0}
                  onClick={() =>
                    mudarPagina(
                      Math.max(
                        0,
                        filtros.offset - LIMITE
                      )
                    )
                  }
                >
                  Anterior
                </button>

                <span>
                  {paginaAtual} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={
                    paginaAtual >= totalPaginas
                  }
                  onClick={() =>
                    mudarPagina(
                      filtros.offset + LIMITE
                    )
                  }
                >
                  Próxima
                </button>
              </div>
            )}

        </section>
      </main>

      {/* RODAPE */}

      <footer
        className="pp-footer"
        id="transparencia"
      >
        <div className="pp-wrap">
          <div className="pp-footer-grid">

            <section>
              <div className="pp-footer-brand">
                <House size={24} />

                <strong>ObraFácil</strong>
              </div>

              <p>
                Tecnologia a serviço da
                transparência pública.
              </p>
            </section>

            <section>
              <h2>Transparência</h2>

              <p>
                Acompanhe as informações públicas
                sobre o andamento físico,
                os prazos, o orçamento previsto
                e os recursos executados
                nas obras municipais.
              </p>
            </section>

          </div>

          <p className="pp-copy">
            © {new Date().getFullYear()} ObraFácil
            — Gestão Pública
          </p>
        </div>
      </footer>

      {/* MODAL DE DETALHES */}

      <dialog
        ref={modal}
        className="pp-dialog"
        aria-labelledby="pp-modal-title"
        onClose={() => setSelecionada(null)}
        onClick={event => {
          if (event.target === modal.current) {
            modal.current.close()
          }
        }}
      >
        {selecionada && (
          <div className="pp-modal">

            {/* CABECALHO DOS DETALHES */}

            <div className="pp-modal-head">
              <div>
                <span className="pp-tag">
                  {selecionada.categoria}
                </span>

                <h2 id="pp-modal-title">
                  {selecionada.nome}
                </h2>
              </div>

              <button
                type="button"
                className="pp-modal-close"
                aria-label="Fechar detalhes"
                onClick={() =>
                  modal.current.close()
                }
              >
                <X size={23} />
              </button>
            </div>

            {/* FOTOGRAFIA REAL DA OBRA */}

            <div className="pp-modal-foto">
              <FotoPublica
                key={selecionada.id}
                obraId={selecionada.id}
              />

              <small>
                Registro fotográfico da obra
              </small>
            </div>

            {/* SITUACAO E LOCALIZACAO */}

            <div className="pp-modal-status">
              <Status
                status={selecionada.status}
              />

              <div className="pp-location">
                <MapPin size={17} />

                <span>
                  {localizacao(selecionada)}
                </span>
              </div>
            </div>

            {/* PROGRESSO FISICO */}

            <section className="pp-modal-progress">
              <Progresso
                titulo="Progresso físico"
                valor={
                  selecionada.progresso_fisico
                }
                status={selecionada.status}
              />
            </section>

            {/* RESUMO PRINCIPAL */}

            <div className="pp-modal-summary">
              <article>
                <Wallet size={23} />

                <small>Investimento previsto</small>

                <strong>
                  {moeda(
                    selecionada.orcamento
                      ?.valor_previsto
                  )}
                </strong>
              </article>

              <article>
                <CalendarDays size={23} />

                <small>Previsão de conclusão</small>

                <strong>
                  {dataBR(
                    selecionada.cronograma
                      ?.previsao_conclusao
                  )}
                </strong>
              </article>
            </div>

            {/* SOBRE A OBRA */}

            <section className="pp-modal-section">
              <h3>Sobre a obra</h3>

              <p className="pp-modal-desc">
                {selecionada.descricao ||
                  'Nenhuma descrição disponível.'}
              </p>
            </section>

            {/* INFORMACOES GERAIS */}

            <section className="pp-modal-section">
              <h3>Informações gerais</h3>

              <dl>
                <Informacao
                  titulo="Código da obra"
                  valor={selecionada.codigo}
                />

                <Informacao
                  titulo="Localização"
                  valor={localizacao(selecionada)}
                />

                <Informacao
                  titulo="Endereço"
                  valor={selecionada.endereco}
                />

                <Informacao
                  titulo="Data de início"
                  valor={dataBR(
                    selecionada.cronograma
                      ?.data_inicio
                  )}
                />

                <Informacao
                  titulo="Previsão de conclusão"
                  valor={dataBR(
                    selecionada.cronograma
                      ?.previsao_conclusao
                  )}
                />

                <Informacao
                  titulo="Conclusão real"
                  valor={dataBR(
                    selecionada.cronograma
                      ?.data_conclusao_real
                  )}
                />
              </dl>
            </section>

            {/* INVESTIMENTO PUBLICO */}

            <section className="pp-modal-section">
              <h3>Investimento público</h3>

              <dl>
                <Informacao
                  titulo="Orçamento previsto"
                  valor={moeda(
                    selecionada.orcamento
                      ?.valor_previsto
                  )}
                />

                <Informacao
                  titulo="Valor executado"
                  valor={moeda(
                    selecionada.orcamento
                      ?.valor_executado
                  )}
                />

                <Informacao
                  titulo="Saldo restante"
                  valor={moeda(
                    selecionada.orcamento
                      ?.saldo_restante
                  )}
                />
              </dl>

              <Progresso
                titulo="Execução financeira"
                valor={
                  selecionada.orcamento
                    ?.percentual_executado
                }
                status={
                  Number(
                    selecionada.orcamento
                      ?.percentual_executado
                  ) > 100
                    ? 'atrasada'
                    : 'concluida'
                }
              />
            </section>

            <button
              type="button"
              className="pp-modal-back"
              onClick={() =>
                modal.current.close()
              }
            >
              Voltar para obras
            </button>

          </div>
        )}
      </dialog>

    </div>
  )
}
