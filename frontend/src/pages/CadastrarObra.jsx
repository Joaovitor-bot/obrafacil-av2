
import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import axios from 'axios'

import '../styles/CadastrarObra.css'

const formularioInicial = {
  nome: '',
  descricao: '',
  categoria_id: '',
  municipio_id: '',
  bairro: '',
  endereco: '',
  secretaria_id: '',
  responsavel_id: '',
  empresa_id: '',
  data_inicio: '',
  previsao_conclusao: '',
  valor_previsto: '',
}

const opcoesIniciais = {
  categorias: [],
  municipios: [],
  secretarias: [],
  responsaveis: [],
  empresas: [],
}

function Campo({ titulo, obrigatorio, children }) {
  return (
    <label className="cadastro-field">
      <span>
        {titulo}

        {obrigatorio && (
          <span className="cadastro-required"> *</span>
        )}
      </span>

      {children}
    </label>
  )
}

export default function CadastrarObra() {
  const navigate = useNavigate()
  const { token, sair } = useOutletContext()

  const [formulario, setFormulario] = useState(formularioInicial)
  const [opcoes, setOpcoes] = useState(opcoesIniciais)

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [erroOpcoes, setErroOpcoes] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    axios.get('/api/obras/cadastro/opcoes', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(({ data }) => setOpcoes(data))
      .catch(error => {
        if (axios.isCancel(error)) return

        if ([401, 403].includes(error.response?.status)) {
          sair()
        } else {
          setErroOpcoes(
            'Não foi possível carregar as opções do cadastro.'
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCarregando(false)
        }
      })

    return () => controller.abort()
  }, [token, sair])

  function alterar(event) {
    const { name, value } = event.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value,
    }))
  }

  function propriedades(campo) {
    return {
      name: campo,
      value: formulario[campo],
      onChange: alterar,
    }
  }

  function selecionar(campo, lista, obrigatorio = false) {
    return (
      <select
        {...propriedades(campo)}
        required={obrigatorio}
      >
        <option value="">
          {obrigatorio ? 'Selecione...' : 'Não informado'}
        </option>

        {lista.map(item => (
          <option key={item.id} value={item.id}>
            {item.nome}{item.uf ? ` - ${item.uf}` : ''}
          </option>
        ))}
      </select>
    )
  }

  async function salvar(event) {
    event.preventDefault()

    if (salvando || carregando || erroOpcoes) return

    setErro('')

    if (!formulario.nome.trim()) {
      setErro('Informe o nome da obra.')
      return
    }

    if (
      formulario.previsao_conclusao <
      formulario.data_inicio
    ) {
      setErro(
        'A previsão de conclusão não pode ser anterior à data de início.'
      )

      return
    }

    if (Number(formulario.valor_previsto) <= 0) {
      setErro('Informe um orçamento maior que zero.')
      return
    }

    const dados = {
      ...formulario,

      nome: formulario.nome.trim(),

      descricao: formulario.descricao.trim() || null,
      bairro: formulario.bairro.trim() || null,
      endereco: formulario.endereco.trim() || null,

      categoria_id: Number(formulario.categoria_id),
      municipio_id: Number(formulario.municipio_id),

      secretaria_id: formulario.secretaria_id
        ? Number(formulario.secretaria_id)
        : null,

      responsavel_id: formulario.responsavel_id
        ? Number(formulario.responsavel_id)
        : null,

      empresa_id: formulario.empresa_id
        ? Number(formulario.empresa_id)
        : null,
    }

    setSalvando(true)

    try {
      await axios.post(
        '/api/obras/cadastro/completo',
        dados,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      navigate('/gestao/obras', {
        replace: true,
        state: {
          mensagem: 'Obra cadastrada com sucesso!',
        },
      })

    } catch (error) {
      if ([401, 403].includes(error.response?.status)) {
        sair()
        return
      }

      const detalhe = error.response?.data?.detail

      if (typeof detalhe === 'string') {
        setErro(detalhe)

      } else if (Array.isArray(detalhe)) {
        setErro(
          detalhe.map(item => item.msg).join(' | ')
        )

      } else {
        setErro('Não foi possível cadastrar a obra.')
      }

    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="cadastro-page">
      <div className="admin-page-heading">
        <div>
          <h1>Cadastrar nova obra</h1>

          <p>
            Preencha os dados para adicionar uma nova obra ao sistema.
          </p>
        </div>
      </div>

      {carregando && (
        <p role="status">Carregando opções...</p>
      )}

      {erroOpcoes && (
        <div className="cadastro-erro" role="alert">
          {erroOpcoes}

          <button
            className="admin-secondary"
            onClick={() => window.location.reload()}
          >
            Tentar novamente
          </button>
        </div>
      )}

      <form className="cadastro-form" onSubmit={salvar}>
        <fieldset
          className="cadastro-fieldset"
          disabled={carregando || salvando || Boolean(erroOpcoes)}
        >
          {/* INFORMACOES GERAIS */}

          <section className="cadastro-card">
            <h2>Informações gerais</h2>

            <Campo titulo="Nome da obra" obrigatorio>
              <input
                type="text"
                {...propriedades('nome')}
                placeholder="Ex: Reforma da Escola Municipal João XXIII"
                maxLength={150}
                required
              />
            </Campo>

            <Campo titulo="Descrição">
              <textarea
                {...propriedades('descricao')}
                placeholder="Ex: Descreva o escopo e objetivos da obra..."
                maxLength={1000}
              />
            </Campo>

            <div className="cadastro-grid">
              <Campo titulo="Categoria" obrigatorio>
                {selecionar(
                  'categoria_id',
                  opcoes.categorias,
                  true
                )}
              </Campo>

              <Campo titulo="Município" obrigatorio>
                {selecionar(
                  'municipio_id',
                  opcoes.municipios,
                  true
                )}
              </Campo>

              <Campo titulo="Bairro">
                <input
                  type="text"
                  {...propriedades('bairro')}
                  placeholder="Ex: Boa Viagem"
                  maxLength={100}
                />
              </Campo>

              <Campo titulo="Endereço">
                <input
                  type="text"
                  {...propriedades('endereco')}
                  placeholder="Ex: Rua das Palmeiras, 460"
                  maxLength={200}
                />
              </Campo>
            </div>
          </section>

          {/* RESPONSAVEIS */}

          <section className="cadastro-card">
            <h2>Responsáveis</h2>

            <Campo titulo="Órgão responsável">
              {selecionar(
                'secretaria_id',
                opcoes.secretarias
              )}
            </Campo>

            <div className="cadastro-grid">
              <Campo titulo="Gestor responsável">
                {selecionar(
                  'responsavel_id',
                  opcoes.responsaveis
                )}
              </Campo>

              <Campo titulo="Empresa contratada">
                {selecionar(
                  'empresa_id',
                  opcoes.empresas
                )}
              </Campo>
            </div>

            {(
              opcoes.secretarias.length === 0 ||
              opcoes.responsaveis.length === 0 ||
              opcoes.empresas.length === 0
            ) && (
              <p className="cadastro-ajuda">
                Alguns cadastros auxiliares ainda não possuem registros.
                Esses campos são opcionais.
              </p>
            )}
          </section>

          {/* PLANEJAMENTO */}

          <section className="cadastro-card">
            <h2>Planejamento</h2>

            <div className="cadastro-grid">
              <Campo titulo="Data de início" obrigatorio>
                <input
                  type="date"
                  {...propriedades('data_inicio')}
                  required
                />
              </Campo>

              <Campo
                titulo="Previsão de conclusão"
                obrigatorio
              >
                <input
                  type="date"
                  {...propriedades('previsao_conclusao')}
                  min={formulario.data_inicio || undefined}
                  required
                />
              </Campo>

              <Campo
                titulo="Orçamento previsto (R$)"
                obrigatorio
              >
                <input
                  type="number"
                  {...propriedades('valor_previsto')}
                  placeholder="Ex: 850000"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  required
                />
              </Campo>
            </div>
          </section>

          {erro && (
            <div className="cadastro-erro" role="alert">
              {erro}
            </div>
          )}

          <div className="cadastro-actions">
            <button
              type="button"
              className="cadastro-cancelar"
              onClick={() => navigate('/gestao/obras')}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="admin-primary"
              disabled={salvando}
            >
              {salvando ? 'Salvando...' : 'Salvar Obra'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
