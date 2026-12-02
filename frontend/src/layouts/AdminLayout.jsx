import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react'

import {
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom'

import {
  House,
  LayoutDashboard,
  Building2,
  Plus,
  ChartLine,
  Eye,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

import axios from 'axios'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import '../styles/Dashboard.css'

gsap.registerPlugin(useGSAP)

const menuItems = [
  {
    nome: 'Dashboard',
    rota: '/dashboard',
    icone: LayoutDashboard,
  },
  {
    nome: 'Obras',
    rota: '/gestao/obras',
    icone: Building2,
  },
  {
    nome: 'Cadastrar Obras',
    rota: '/gestao/obras/nova',
    icone: Plus,
  },
  {
    nome: 'Relatórios',
    rota: '/gestao/relatorios',
    icone: ChartLine,
  },
  {
    nome: 'Consulta Pública',
    rota: '/obras',
    icone: Eye,
  },
  {
    nome: 'Configurações',
    rota: '/gestao/configuracoes',
    icone: Settings,
  },
]

export default function AdminLayout() {
  const navigate = useNavigate()

  const container = useRef(null)
  const sidebar = useRef(null)
  const botaoMenu = useRef(null)

  const [usuario, setUsuario] = useState(null)
  const [erro, setErro] = useState('')

  const [aberto, setAberto] = useState(
    () => window.innerWidth > 900
  )

  const [token] = useState(
    () =>
      sessionStorage.getItem('obrafacil_token') ||
      localStorage.getItem('obrafacil_token')
  )

  const sair = useCallback(() => {
    sessionStorage.removeItem('obrafacil_token')
    localStorage.removeItem('obrafacil_token')

    navigate('/login', { replace: true })
  }, [navigate])

  // Valida a sessão do usuário
  useEffect(() => {
    if (!token) {
      sair()
      return
    }

    const controller = new AbortController()

    axios.get('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (!['gestor', 'administrador'].includes(data.perfil)) {
          sair()
          return
        }

        setUsuario(data)
      })
      .catch((error) => {
        if (axios.isCancel(error)) return

        if ([401, 403].includes(error.response?.status)) {
          sair()
        } else {
          setErro('Não foi possível verificar sua sessão.')
        }
      })

    return () => controller.abort()
  }, [token, sair])

  // Adapta o menu ao tamanho da tela
  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)')

    function ajustar(event) {
      setAberto(event.matches)
    }

    media.addEventListener('change', ajustar)

    return () => media.removeEventListener('change', ajustar)
  }, [])

  // Animações do menu com GSAP
  useGSAP(() => {
    if (!sidebar.current || !container.current) return

    const reduzir = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const duration = reduzir ? 0 : 0.42

    gsap.to(container.current, {
      '--menu-space': aberto ? '246px' : '0px',
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })

    gsap.to(sidebar.current, {
      x: 0,
      xPercent: aberto ? 0 : -105,
      autoAlpha: aberto ? 1 : 0,
      duration,
      ease: 'power3.inOut',
      overwrite: 'auto',
    })

    gsap.to('.admin-line-1', {
      y: aberto ? 7 : 0,
      rotation: aberto ? 45 : 0,
      duration,
      overwrite: 'auto',
    })

    gsap.to('.admin-line-2', {
      opacity: aberto ? 0 : 1,
      duration,
      overwrite: 'auto',
    })

    gsap.to('.admin-line-3', {
      y: aberto ? -7 : 0,
      rotation: aberto ? -45 : 0,
      duration,
      overwrite: 'auto',
    })

    if (aberto && !reduzir) {
      gsap.fromTo(
        '.admin-nav a',
        { x: -12, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.055,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        }
      )
    }
  }, {
    scope: container,
    dependencies: [aberto, usuario],
  })

  function fecharMenu() {
    setAberto(false)
    botaoMenu.current?.focus()
  }

  function navegar() {
    if (window.innerWidth <= 900) {
      setAberto(false)
    }
  }

  if (erro) {
    return (
      <div className="admin-loading">
        <p role="alert">{erro}</p>

        <button onClick={() => window.location.reload()}>
          Tentar novamente
        </button>

        <button onClick={sair}>Voltar ao login</button>
      </div>
    )
  }

  if (!usuario) {
    return (
      <div className="admin-loading">
        Verificando sessão...
      </div>
    )
  }

  return (
    <div
      className="admin-shell"
      ref={container}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && aberto) fecharMenu()
      }}
    >
      {aberto && (
        <button
          className="admin-overlay"
          aria-label="Fechar menu"
          onClick={fecharMenu}
        />
      )}

      <aside
        ref={sidebar}
        className="admin-sidebar"
        id="admin-sidebar"
        inert={!aberto}
        aria-hidden={!aberto}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <House size={26} />
          </div>

          <div>
            <strong>ObraFácil</strong>
            <small>GESTÃO PÚBLICA</small>
          </div>

          <button
            className="admin-mobile-close"
            onClick={fecharMenu}
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          {menuItems.map(({ nome, rota, icone: Icon }) => (
            <NavLink
              key={rota}
              to={rota}
              end
              onClick={navegar}
            >
              <Icon size={22} />
              <span>{nome}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-user">
          <div className="admin-avatar">
            {usuario.nome?.charAt(0).toUpperCase() || 'G'}
          </div>

          <div className="admin-user-name">
            <strong>{usuario.nome}</strong>

            <small>
              {usuario.perfil === 'administrador'
                ? 'Administrador'
                : 'Gestor'}
            </small>
          </div>

          <button
            onClick={sair}
            aria-label="Sair do sistema"
            title="Sair"
          >
            <LogOut size={21} />
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <button
            ref={botaoMenu}
            className="admin-hamburguer"
            onClick={() => setAberto(!aberto)}
            aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={aberto}
            aria-controls="admin-sidebar"
          >
            <span className="admin-line-1" />
            <span className="admin-line-2" />
            <span className="admin-line-3" />
          </button>

          <span>ObraFácil / Gestão Pública</span>
        </header>

        <div className="admin-content">
          <Outlet context={{ usuario, token, sair }} />
        </div>
      </main>
    </div>
  )
}

