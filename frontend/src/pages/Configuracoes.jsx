
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import {
  Landmark,
  Users,
  Building2,
  Layers,
  MapPin,
  Pencil,
  Save,
} from 'lucide-react'

import axios from 'axios'

import '../styles/Configuracoes.css'

const cadastros = [
  {
    id: 'secretarias',
    titulo: 'Secretarias',
    singular: 'secretaria',
    Icon: Landmark,
    campos: [
      { id: 'nome', titulo: 'Nome da secretaria', max: 100, required: true },
      { id: 'sigla', titulo: 'Sigla', max: 10, required: true },
    ],
  },
  {
    id: 'responsaveis',
    titulo: 'Responsáveis',
    singular: 'responsável',
    Icon: Users,
    campos: [
      { id: 'nome', titulo: 'Nome completo', max: 100, required: true },
      { id: 'cargo', titulo: 'Cargo', max: 80, required: true },
      { id: 'email', titulo: 'E-mail', max: 150, type: 'email' },
      { id: 'telefone', titulo: 'Telefone', max: 20, type: 'tel' },
    ],
  },
  {
    id: 'empresas',
    titulo: 'Empresas',
    singular: 'empresa',
    Icon: Building2,
    campos: [
      { id: 'nome', titulo: 'Nome da empresa', max: 100, required: true },
      { id: 'cnpj', titulo: 'CNPJ', max: 18, required: true },
      { id: 'email', titulo: 'E-mail', max: 150, type: 'email' },
      { id: 'telefone', titulo: 'Telefone', max: 20, type: 'tel' },
    ],
  },
  {
    id: 'categorias',
    titulo: 'Categorias',
    singular: 'categoria',
    Icon: Layers,
    campos: [
      { id: 'nome', titulo: 'Nome da categoria', max: 100, required: true },
    ],
  },
  {
    id: 'municipios',
    titulo: 'Municípios',
    singular: 'município',
    Icon: MapPin,
    campos: [
      { id: 'nome', titulo: 'Nome do município', max: 100, required: true },
      { id: 'uf', titulo: 'UF', max: 2, required: true },
    ],
  },
]

const estados = [
  'AC', 'AL', 'AP', 'AM', 'BA',
  'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB',
  'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP',
  'SE', 'TO',
]

export default function Configuracoes() {
  const { token, sair } = useOutletContext()

  const [aba, setAba] = useState('secretarias')
  const [registros, setRegistros] = useState([])
  const [formulario, setFormulario] = useState({})
  const [editando, setEditando] = useState(null)

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)

  const [erro, setErro] = useState('')
  const [erroCarga, setErroCarga] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [revisao, setRevisao] = useState(0)

  const cadastro = cadastros.find(item => item.id === aba)

  const url = `/api/configuracoes/${aba}`

  useEffect(() => {
    const controller = new AbortController()

    axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
      timeout: 10000,
    })
      .then(({ data }) => {
        setRegistros(data)
        setErroCarga('')
      })
      .catch(error => {
        if (axios.isCancel(error)) return

        if ([401, 403].includes(error.response?.status)) {
          sair()
        } else {
          setErroCarga(
            'Não foi possível carregar os registros.'
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCarregando(false)
        }
      })

    return () => controller.abort()
  }, [url, token, sair, revisao])

  function selecionarAba(id) {
    if (id === aba || salvando) return

    setAba(id)
    setRegistros([])
    setFormulario({})
    setEditando(null)
    setErro('')
    setErroCarga('')
    setSucesso('')
    setCarregando(true)
  }

  function alterar(event) {
    const { name, value } = event.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value,
    }))
  }

  function cancelar() {
    setFormulario({})
    setEditando(null)
    setErro('')
  }

  function editar(registro) {
    setEditando(registro.id)
    setFormulario(registro)
    setErro('')
    setSucesso('')
  }

  function recarregar() {
    setCarregando(true)
    setErroCarga('')
    setRevisao(anterior => anterior + 1)
  }

  async function salvar(event) {
    event.preventDefault()

    if (salvando) return

    setSalvando(true)
    setErro('')
    setSucesso('')

    const dados = Object.fromEntries(
      cadastro.campos.map(campo => [
        campo.id,
        String(formulario[campo.id] ?? '').trim() || null,
      ])
    )

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      timeout: 15000,
    }

    try {
      if (editando !== null) {
        await axios.put(
          `${url}/${editando}`,
          dados,
          config
        )
      } else {
        await axios.post(url, dados, config)
      }

      setSucesso(
        editando !== null
          ? 'Registro atualizado com sucesso!'
          : 'Registro cadastrado com sucesso!'
      )

      cancelar()
      recarregar()

    } catch (error) {
      if ([401, 403].includes(error.response?.status)) {
        sair()
        return
      }

      const detalhe = error.response?.data?.detail

      setErro(
        typeof detalhe === 'string'
          ? detalhe
          : 'Não foi possível salvar o registro.'
      )

    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="config-page">
      <div className="admin-page-heading">
        <div>
          <h1>Configurações</h1>

          <p>
            Gerencie os cadastros auxiliares do sistema.
          </p>
        </div>
      </div>

      {/* MENU DE CONFIGURACOES */}

      <nav
        className="config-tabs"
        aria-label="Cadastros auxiliares"
      >
        {cadastros.map(({ id, titulo, Icon }) => (
          <button
            key={id}
            type="button"
            disabled={salvando}
            aria-pressed={aba === id}
            className={`config-tab ${
              aba === id ? 'ativo' : ''
            }`}
            onClick={() => selecionarAba(id)}
          >
            <Icon size={19} />
            {titulo}
          </button>
        ))}
      </nav>

      {/* FORMULARIO */}

      <article className="config-card">
        <h2>
          {editando !== null
            ? `Editar ${cadastro.singular}`
            : `Novo cadastro — ${cadastro.titulo}`}
        </h2>

        <form onSubmit={salvar}>
          <fieldset disabled={salvando}>
            <div className="config-form-grid">
              {cadastro.campos.map(campo => (
                <label
                  key={campo.id}
                  className="config-field"
                >
                  <span>
                    {campo.titulo}

                    {campo.required && (
                      <span className="config-required">
                        {' '}*
                      </span>
                    )}
                  </span>

                  {campo.id === 'uf' ? (
                    <select
                      name="uf"
                      value={formulario.uf ?? ''}
                      onChange={alterar}
                      required
                    >
                      <option value="">Selecione...</option>

                      {estados.map(uf => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={campo.id}
                      type={campo.type || 'text'}
                      value={formulario[campo.id] ?? ''}
                      onChange={alterar}
                      placeholder={campo.titulo}
                      maxLength={campo.max}
                      required={campo.required}
                    />
                  )}
                </label>
              ))}
            </div>

            {erro && (
              <p className="config-alert erro" role="alert">
                {erro}
              </p>
            )}

            {sucesso && (
              <p className="config-alert sucesso" role="status">
                {sucesso}
              </p>
            )}

            <div className="config-actions">
              {editando !== null && (
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={cancelar}
                >
                  Cancelar
                </button>
              )}

              <button
                type="submit"
                className="admin-primary"
                disabled={salvando}
              >
                <Save size={16} />

                {salvando
                  ? 'Salvando...'
                  : editando !== null
                    ? 'Salvar alterações'
                    : 'Salvar cadastro'}
              </button>
            </div>
          </fieldset>
        </form>
      </article>

      {/* REGISTROS CADASTRADOS */}

      <article className="config-card">
        <div className="config-heading">
          <h2>{cadastro.titulo} cadastrados</h2>

          <span>
            {carregando
              ? 'Carregando...'
              : `${registros.length} registro(s)`}
          </span>
        </div>

        {erroCarga ? (
          <div className="config-alert erro" role="alert">
            <p>{erroCarga}</p>

            <button
              className="admin-secondary"
              onClick={recarregar}
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="config-table-container">
            <table className="config-table">
              <thead>
                <tr>
                  {cadastro.campos.map(campo => (
                    <th key={campo.id}>
                      {campo.titulo}
                    </th>
                  ))}

                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  <tr>
                    <td
                      className="config-empty"
                      colSpan={cadastro.campos.length + 1}
                    >
                      Carregando registros...
                    </td>
                  </tr>
                ) : registros.length === 0 ? (
                  <tr>
                    <td
                      className="config-empty"
                      colSpan={cadastro.campos.length + 1}
                    >
                      Nenhum registro cadastrado.
                    </td>
                  </tr>
                ) : registros.map(registro => (
                  <tr key={registro.id}>
                    {cadastro.campos.map(campo => (
                      <td key={campo.id}>
                        {registro[campo.id] || 'Não informado'}
                      </td>
                    ))}

                    <td>
                      <button
                        type="button"
                        disabled={salvando}
                        className={`config-edit ${
                          editando === registro.id
                            ? 'ativo'
                            : ''
                        }`}
                        onClick={() => editar(registro)}
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  )
}
