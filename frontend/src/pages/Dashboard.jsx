import {
  useState,
  useEffect,
  useRef,
} from 'react'

import {
  Link,
  useOutletContext,
} from 'react-router-dom'

import {
  Plus,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Wallet,
} from 'lucide-react'

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

import axios from 'axios'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import '../styles/Dashboard.css'

gsap.registerPlugin(useGSAP)

function moeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(valor))
}

function percentual(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    maximumFractionDigits: 2,
  }) + '%'
}

function Barra({ valor, cor = '#1a76d8' }) {
  return (
    <div className="admin-bar">
      <span
        style={{
          width: `${Math.max(0, Math.min(100, Number(valor) || 0))}%`,
          background: cor,
        }}
      />
    </div>
  )
}

export default function Dashboard() {
  const { token, sair } = useOutletContext()

  const container = useRef(null)

  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    axios.get('/api/dashboard', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(({ data }) => setDados(data))
      .catch((error) => {
        if (axios.isCancel(error)) return

        if ([401, 403].includes(error.response?.status)) {
          sair()
        } else {
          setErro('Não foi possível carregar o dashboard.')
        }
      })

    return () => controller.abort()
  }, [token, sair])

  useGSAP(() => {
    if (!dados) return

    if (window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches) return

    gsap.fromTo(
      '.admin-kpi, .admin-panel',
      { opacity: 0, y: 15 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      }
    )

    gsap.fromTo(
      '.admin-bar span',
      { scaleX: 0 },
      {
        scaleX: 1,
        transformOrigin: 'left center',
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      }
    )
  }, {
    scope: container,
    dependencies: [dados],
  })

  if (erro) {
    return (
      <div role="alert" className="admin-panel">
        <p>{erro}</p>
        <button onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!dados) {
    return <p>Carregando indicadores...</p>
  }

  const obras = dados.obras
  const financeiro = dados.financeiro
  const alertas = dados.alertas

  const graficos = [
    {
      name: 'Em andamento',
      value: obras.em_andamento,
      color: '#1a76d8',
    },
    {
      name: 'Concluídas',
      value: obras.concluidas,
      color: '#16a34a',
    },
    {
      name: 'Atrasadas',
      value: obras.atrasadas,
      color: '#dc2626',
    },
    {
      name: 'Planejadas',
      value: obras.planejadas,
      color: '#f5b73b',
    },
  ]

  const indicadores = [
    {
      nome: 'Obras em andamento',
      valor: obras.em_andamento,
      Icon: Wrench,
      cor: '#1a76d8',
    },
    {
      nome: 'Obras concluídas',
      valor: obras.concluidas,
      Icon: CheckCircle,
      cor: '#16a34a',
    },
    {
      nome: 'Obras atrasadas',
      valor: obras.atrasadas,
      Icon: AlertTriangle,
      cor: '#dc2626',
    },
    {
      nome: 'Orçamento total',
      valor: moeda(financeiro.valor_previsto_total),
      Icon: Wallet,
      cor: '#14375e',
    },
  ]

  return (
    <section ref={container}>
      <div className="admin-page-heading">
        <div>
          <h1>Dashboard</h1>

          <p>
            Visão geral das obras públicas do município.
          </p>
        </div>

        <Link
          to="/gestao/obras/nova"
          className="admin-primary"
        >
          <Plus size={18} />
          Nova obra
        </Link>
      </div>

      <div className="admin-kpi-grid">
        {indicadores.map(({ nome, valor, Icon, cor }) => (
          <article className="admin-kpi" key={nome}>
            <div className="admin-kpi-top">
              <Icon size={21} color={cor} />
              <span style={{ background: cor }} />
            </div>

            <strong>{valor}</strong>
            <p>{nome}</p>
          </article>
        ))}
      </div>

      <div className="admin-charts-grid">
        <article className="admin-panel">
          <h2>Status das obras</h2>

          <div className="admin-status-chart">
            <div className="admin-donut">
              {obras.total_obras > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={graficos.filter(item => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="87%"
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {graficos
                        .filter(item => item.value > 0)
                        .map(item => (
                          <Cell
                            key={item.name}
                            fill={item.color}
                          />
                        ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-donut-empty" />
              )}

              <div className="admin-donut-center">
                <strong>{obras.total_obras}</strong>
                <small>obras</small>
              </div>
            </div>

            <div className="admin-legend">
              {graficos.map(item => (
                <div key={item.name}>
                  <span
                    style={{ background: item.color }}
                  />
                  <p>{item.name}</p>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-average">
            <span>Progresso físico médio</span>

            <strong>
              {percentual(obras.progresso_medio)}
            </strong>
          </div>

          <Barra valor={obras.progresso_medio} />
        </article>

        <article className="admin-panel">
          <h2>Execução Financeira</h2>

          <div className="admin-finance-grid">
            <div>
              <small>Orçamento previsto</small>

              <strong>
                {moeda(financeiro.valor_previsto_total)}
              </strong>
            </div>

            <div>
              <small>Valor executado</small>

              <strong className="admin-green">
                {moeda(financeiro.valor_executado_total)}
              </strong>
            </div>

            <div>
              <small>% Executado</small>

              <strong className="admin-blue">
                {financeiro.percentual_executado === null
                  ? 'N/D'
                  : percentual(financeiro.percentual_executado)}
              </strong>
            </div>
          </div>

          <Barra
            valor={financeiro.percentual_executado}
            cor={
              Number(financeiro.percentual_executado) > 100
                ? '#dc2626'
                : '#16a34a'
            }
          />

          <h3 className="admin-category-title">
            Execução financeira por categoria
          </h3>

          <div className="admin-categories">
            {dados.categorias.map(categoria => (
              <div key={categoria.categoria_id}>
                <span>{categoria.categoria}</span>

                <Barra
                  valor={categoria.percentual_executado}
                  cor={
                    Number(categoria.percentual_executado) > 100
                      ? '#dc2626'
                      : '#1a76d8'
                  }
                />

                <strong>
                  {categoria.percentual_executado === null
                    ? 'N/D'
                    : percentual(categoria.percentual_executado)}
                </strong>
              </div>
            ))}
          </div>

          <div className="admin-saldo">
            <span>Saldo restante</span>

            <strong
              style={{
                color: Number(financeiro.saldo_restante) < 0
                  ? '#b91c1c'
                  : '#14375e',
              }}
            >
              {moeda(financeiro.saldo_restante)}
            </strong>
          </div>
        </article>
      </div>

      <article className="admin-panel admin-attention">
        <div className="admin-panel-heading">
          <h2>Obras que precisam de atenção</h2>

          <Link
            className="admin-secondary"
            to="/gestao/obras"
          >
            Ver todas
          </Link>
        </div>

        {alertas.length === 0 && (
          <p>Nenhuma obra precisa de atenção no momento.</p>
        )}

        {alertas.map(obra => (
          <Link
            className="admin-attention-row"
            key={obra.id}
            to={`/gestao/obras/${obra.id}`}
          >
            <span className={
              obra.tipo === 'atrasada'
                ? 'admin-danger-tag'
                : 'admin-warning-tag'
            }>
              {obra.tipo === 'atrasada'
                ? 'Atrasada'
                : 'Atenção'}
            </span>

            <strong>{obra.nome}</strong>

            <small>
              {obra.tipo === 'atrasada'
                ? `${Math.abs(obra.dias_restantes)} dia(s) de atraso`
                : obra.dias_restantes === 0
                  ? `Vence hoje - ${percentual(obra.progresso_fisico)} concluída`
                  : `Prazo em ${obra.dias_restantes} dia(s) - ${percentual(obra.progresso_fisico)} concluída`}
            </small>
          </Link>
        ))}
      </article>
    </section>
  )
}
