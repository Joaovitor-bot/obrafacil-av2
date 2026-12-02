
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { House, Eye, EyeOff } from 'lucide-react'
import axios from 'axios'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import '../styles/Login.css'

gsap.registerPlugin(useGSAP)

export default function Login() {
  const navigate = useNavigate()
  const container = useRef(null)

  const [identificador, setIdentificador] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [manterConectado, setManterConectado] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  useGSAP(() => {
    if (window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches) return

    gsap.from('.login-brand, .login-frase > *', {
      opacity: 0,
      y: 24,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    })

    gsap.from('.login-form-box', {
      opacity: 0,
      x: 24,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    })
  }, { scope: container })

  async function entrar(event) {
    event.preventDefault()

    setErro('')
    setAviso('')
    setCarregando(true)

    try {
      const { data } = await axios.post(
        '/api/auth/login',
        {
          identificador: identificador.trim(),
          senha,
        }
      )

      if (!data.access_token) {
        throw new Error('Token não recebido')
      }

      sessionStorage.removeItem('obrafacil_token')
      localStorage.removeItem('obrafacil_token')

      const armazenamento = manterConectado
        ? localStorage
        : sessionStorage

      armazenamento.setItem(
        'obrafacil_token',
        data.access_token
      )

      navigate('/dashboard', { replace: true })
    } catch (error) {
      if (error.response?.status === 401) {
        setErro('E-mail, CPF ou senha inválidos.')
      } else if (error.response?.status === 403) {
        setErro('Seu acesso não está autorizado.')
      } else {
        setErro('Não foi possível entrar. Tente novamente.')
      }
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login-page" ref={container}>
      <section className="login-hero">
        <div className="login-brand">
          <div className="login-brand-icon">
            <House size={32} />
          </div>

          <div>
            <h2>ObraFácil</h2>
            <span>GESTÃO PÚBLICA</span>
          </div>
        </div>

        <div className="login-frase">
          <p>Acompanhe.</p>
          <p>Gerencie.</p>

          <p className="login-destaque">
            Transparência para todos.
          </p>

          <span className="login-descricao">
            Plataforma de monitoramento de obras
            públicas municipais.
          </span>
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-form-box">
          <h1>Entrar na plataforma</h1>

          <p className="login-subtitulo">
            Acesse com suas credenciais institucionais.
          </p>

          <form onSubmit={entrar}>
            <div className="login-field">
              <label htmlFor="identificador">
                E-mail ou CPF
              </label>

              <input
                id="identificador"
                type="text"
                placeholder="Digite seu e-mail ou CPF"
                autoComplete="username"
                value={identificador}
                onChange={(event) =>
                  setIdentificador(event.target.value)
                }
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="senha">Senha</label>

              <div className="login-password">
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(event) =>
                    setSenha(event.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="login-eye"
                  aria-label={
                    mostrarSenha
                      ? 'Ocultar senha'
                      : 'Mostrar senha'
                  }
                  onClick={() =>
                    setMostrarSenha(!mostrarSenha)
                  }
                >
                  {mostrarSenha
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="login-check">
                <input
                  type="checkbox"
                  checked={manterConectado}
                  onChange={(event) =>
                    setManterConectado(event.target.checked)
                  }
                />
                Manter conectado
              </label>

              <button
                type="button"
                className="login-link"
                onClick={() => setAviso(
                  'Para recuperar sua senha, entre em contato com o administrador do sistema.'
                )}
              >
                Esqueceu a senha?
              </button>
            </div>

            {erro && (
              <p className="login-erro" role="alert">
                {erro}
              </p>
            )}

            {aviso && (
              <p className="login-aviso" role="status">
                {aviso}
              </p>
            )}

            <button
              className="login-btn login-btn-primary"
              type="submit"
              disabled={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="login-divider" />

          <p className="login-citizen-label">
            Acesso para cidadãos
          </p>

          <Link
            to="/obras"
            className="login-btn login-btn-outline"
          >
            <Eye size={20} />
            Consultar obras como cidadão
          </Link>
        </div>
      </section>
    </main>
  )
}

export function DashboardInicial() {
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const token =
      sessionStorage.getItem('obrafacil_token') ||
      localStorage.getItem('obrafacil_token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    const controller = new AbortController()

    axios.get('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(({ data }) => setUsuario(data))
      .catch((error) => {
        if (axios.isCancel(error)) return

        if ([401, 403].includes(error.response?.status)) {
          sessionStorage.removeItem('obrafacil_token')
          localStorage.removeItem('obrafacil_token')
          navigate('/login', { replace: true })
        } else {
          setErro('Não foi possível verificar sua sessão.')
        }
      })

    return () => controller.abort()
  }, [navigate])

  function sair() {
    sessionStorage.removeItem('obrafacil_token')
    localStorage.removeItem('obrafacil_token')
    navigate('/login', { replace: true })
  }

  return (
    <main className="conteudo">
      <h1>Área do gestor</h1>

      {erro && <p role="alert">{erro}</p>}

      {!usuario && !erro && <p>Verificando sessão...</p>}

      {usuario && (
        <>
          <h2>Bem-vindo, {usuario.nome}!</h2>
          <p>Autenticação realizada com sucesso.</p>
          <p>Perfil: {usuario.perfil}</p>
        </>
      )}

      <button
        type="button"
        className="login-btn login-btn-primary"
        onClick={sair}
      >
        Sair
      </button>
    </main>
  )
}
