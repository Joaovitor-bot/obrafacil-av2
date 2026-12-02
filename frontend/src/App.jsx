
import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router-dom'

// ESTILOS COMPARTILHADOS

import './styles/Login.css'
import './styles/Obras.css'

// LAYOUT ADMINISTRATIVO

const AdminLayout = lazy(
  () => import('./layouts/AdminLayout')
)

// PAGINAS COM CARREGAMENTO SOB DEMANDA

const Login = lazy(
  () => import('./pages/Login')
)

const Dashboard = lazy(
  () => import('./pages/Dashboard')
)

const Obras = lazy(
  () => import('./pages/Obras')
)

const CadastrarObra = lazy(
  () => import('./pages/CadastrarObra')
)

const DetalhesObra = lazy(
  () => import('./pages/DetalhesObra')
)

const Relatorios = lazy(
  () => import('./pages/Relatorios')
)

const Configuracoes = lazy(
  () => import('./pages/Configuracoes')
)

const PortalPublico = lazy(
  () => import('./pages/PortalPublico')
)

// TELA DE CARREGAMENTO

function Carregamento() {
  return (
    <div className="app-loading" role="status">
      <div className="app-spinner" />

      <p>Carregando...</p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Carregamento />}>
        <Routes>

          {/* AUTENTICACAO */}

          <Route
            path="/"
            element={<Login />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          {/* CONSULTA PUBLICA */}

          <Route
            path="/obras"
            element={<PortalPublico />}
          />

          <Route
            path="/consulta-publica"
            element={<PortalPublico />}
          />

          {/* AREA ADMINISTRATIVA */}

          <Route element={<AdminLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/gestao/obras"
              element={<Obras />}
            />

            <Route
              path="/gestao/obras/nova"
              element={<CadastrarObra />}
            />

            <Route
              path="/gestao/obras/:id"
              element={<DetalhesObra />}
            />

            <Route
              path="/gestao/relatorios"
              element={<Relatorios />}
            />

            <Route
              path="/gestao/configuracoes"
              element={<Configuracoes />}
            />

          </Route>

          {/* PAGINA NAO ENCONTRADA */}

          <Route
            path="*"
            element={
              <main className="app-loading">
                <h1>Página não encontrada</h1>

                <Link to="/login">
                  Voltar ao início
                </Link>
              </main>
            }
          />

        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
