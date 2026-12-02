
import { useEffect, useState } from 'react'

import {
  Link,
  useParams,
  useNavigate,
  useOutletContext,
} from 'react-router-dom'

import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
} from 'lucide-react'

import axios from 'axios'

import HistoricoObra from '../components/HistoricoObra'
import FotoObra from '../components/FotoObra'

import '../styles/DetalhesObra.css'

const statusLabels = {
  planejada: 'Planejada',
  andamento: 'Em andamento',
  atrasada: 'Atrasada',
  concluida: 'Concluída',
}

const cores = {
  planejada: '#f4a62a',
  andamento: '#1a76d8',
  atrasada: '#dc3535',
  concluida: '#16a34a',
}

function moeda(valor) {
  if (valor == null) return '—'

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

function mensagemErro(error) {
  const detalhe = error.response?.data?.detail

  if (typeof detalhe === 'string') return detalhe

  if (Array.isArray(detalhe)) {
    return detalhe.map(item => item.msg).join(' | ')
  }

  return 'Não foi possível concluir a operação.'
}

function nomeReferencia(lista, id) {
  return lista.find(item => item.id === id)?.nome
    || 'Não informado'
}

function diasParaPrazo(prazo) {
  if (!prazo) return null

  const hoje = new Date()

  const atual = Date.UTC(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  )

  return Math.round(
    (Date.parse(prazo + 'T00:00:00Z') - atual)
    / 86400000
  )
}

function Barra({ valor, cor }) {
  return (
    <div className="detalhe-progress">
      <div
        style={{
          width: `${Math.max(
            0,
            Math.min(100, Number(valor) || 0)
          )}%`,
          background: cor,
        }}
      />
    </div>
  )
}

function Informacao({ titulo, valor }) {
  return (
    <div>
      <dt>{titulo}</dt>
      <dd>{valor || 'Não informado'}</dd>
    </div>
  )
}

function Campo({ titulo, children }) {
  return (
    <label className="detalhe-field">
      <span>{titulo}</span>
      {children}
    </label>
  )
}

export default function DetalhesObra() {
  const { id } = useParams()

  const navigate = useNavigate()

  const { usuario, token, sair } = useOutletContext()

  const [dados, setDados] = useState(null)
  const [revisao, setRevisao] = useState(0)

  const [modo, setModo] = useState('')
  const [formulario, setFormulario] = useState({})

  const [salvando, setSalvando] = useState(false)

  const [erroCarga, setErroCarga] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const url = `/api/obras/${encodeURIComponent(id)}`

  // CARREGAMENTO DOS DADOS

  useEffect(() => {
    const controller = new AbortController()

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    }

    Promise.all([
      axios.get(url, config),

      axios.get(
        `/api/publico/obras/${encodeURIComponent(id)}`,
        config
      ),

      axios.get(
        '/api/obras/cadastro/opcoes',
        config
      ),
    ])
      .then(([administrativa, publica, opcoes]) => {
        setDados({
          obra: administrativa.data,
          publica: publica.data,
          opcoes: opcoes.data,
        })
      })
      .catch(error => {
        if (axios.isCancel(error)) return

        if (error.response?.status === 401) {
          sair()
        } else {
          setErroCarga(
            error.response?.status === 404
              ? 'Obra não encontrada.'
              : mensagemErro(error)
          )
        }
      })

    return () => controller.abort()
  }, [id, url, token, sair, revisao])

  function recarregar() {
    setDados(null)
    setErroCarga('')
    setRevisao(anterior => anterior + 1)
  }

  // CONTROLE DOS FORMULARIOS

  function alterar(event) {
    const { name, value, type, checked } = event.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function propriedades(campo) {
    return {
      name: campo,
      value: formulario[campo] ?? '',
      onChange: alterar,
    }
  }

  function abrirFormulario(tipo) {
    const obra = dados.obra
    const publica = dados.publica

    setErro('')
    setSucesso('')

    if (tipo === 'editar') {
      setFormulario({
        codigo: obra.codigo,
        nome: obra.nome,
        descricao: obra.descricao ?? '',
        categoria_id: obra.categoria_id,
        municipio_id: obra.municipio_id,
        secretaria_id: obra.secretaria_id ?? '',
        responsavel_id: obra.responsavel_id ?? '',
        empresa_id: obra.empresa_id ?? '',
        bairro: obra.bairro ?? '',
        endereco: obra.endereco ?? '',
        destaque: obra.destaque,
      })
    }

    if (tipo === 'progresso') {
      setFormulario({
        status: obra.status,
        progresso_fisico: obra.progresso_fisico,
        valor_executado:
          publica.orcamento?.valor_executado ?? '0',
        observacao: '',
      })
    }

    if (tipo === 'orcamento') {
      setFormulario({
        valor_previsto:
          publica.orcamento?.valor_previsto ?? '',
      })
    }

    if (tipo === 'cronograma') {
      setFormulario({
        data_inicio:
          publica.cronograma?.data_inicio ?? '',

        previsao_conclusao:
          publica.cronograma?.previsao_conclusao ?? '',
      })
    }

    setModo(tipo)
  }

  function fecharFormulario() {
    setModo('')
    setErro('')
  }

  // SALVAR ALTERACOES

  async function salvar(event) {
    event.preventDefault()

    if (salvando) return

    setErro('')

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    setSalvando(true)

    try {
      // EDITAR INFORMACOES

      if (modo === 'editar') {
        await axios.put(url, {
          ...formulario,

          nome: formulario.nome.trim(),

          categoria_id: Number(formulario.categoria_id),
          municipio_id: Number(formulario.municipio_id),

          secretaria_id:
            Number(formulario.secretaria_id) || null,

          responsavel_id:
            Number(formulario.responsavel_id) || null,

          empresa_id:
            Number(formulario.empresa_id) || null,

          descricao: formulario.descricao.trim() || null,
          bairro: formulario.bairro.trim() || null,
          endereco: formulario.endereco.trim() || null,

          status: dados.obra.status,
          progresso_fisico: dados.obra.progresso_fisico,
        }, config)
      }

      // ATUALIZAR PROGRESSO

      if (modo === 'progresso') {
        const progresso = Number(formulario.progresso_fisico)

        if (
          formulario.status === 'concluida' &&
          progresso !== 100
        ) {
          throw new Error(
            'Uma obra concluída deve possuir 100% de progresso.'
          )
        }

        if (
          formulario.status === 'planejada' &&
          progresso !== 0
        ) {
          throw new Error(
            'Uma obra planejada deve possuir 0% de progresso.'
          )
        }

        if (
          formulario.status === 'andamento' &&
          progresso >= 100
        ) {
          throw new Error(
            'Para registrar 100%, selecione o status Concluída.'
          )
        }

        await axios.patch(
          `${url}/progresso`,
          {
            ...formulario,
            observacao:
              formulario.observacao.trim() || null,
          },
          config
        )
      }

      // ATUALIZAR ORCAMENTO

      if (modo === 'orcamento') {
        await axios.put(
          `${url}/orcamento`,
          formulario,
          config
        )
      }

      // ATUALIZAR CRONOGRAMA

      if (modo === 'cronograma') {
        await axios.put(
          `${url}/cronograma`,
          formulario,
          config
        )
      }

      setModo('')
      setSucesso('Informações atualizadas com sucesso!')

      recarregar()

    } catch (error) {
      if (error.response?.status === 401) {
        sair()
        return
      }

      setErro(
        axios.isAxiosError(error)
          ? mensagemErro(error)
          : error.message
      )

    } finally {
      setSalvando(false)
    }
  }

  // EXCLUIR OBRA

  async function excluir() {
    if (
      salvando ||
      usuario.perfil !== 'administrador'
    ) return

    const confirmado = window.confirm(
      `Excluir permanentemente a obra "${dados.obra.nome}"? ` +
      'O orçamento, o cronograma e o histórico também serão removidos.'
    )

    if (!confirmado) return

    setSalvando(true)
    setErro('')

    try {
      await axios.delete(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      navigate('/gestao/obras', { replace: true })

    } catch (error) {
      if (error.response?.status === 401) {
        sair()
        return
      }

      setErro(mensagemErro(error))

    } finally {
      setSalvando(false)
    }
  }

  // TRATAMENTO DE ERROS

  if (erroCarga) {
    return (
      <div className="detalhe-card">
        <p role="alert">{erroCarga}</p>

        <button
          className="admin-secondary"
          onClick={recarregar}
        >
          Tentar novamente
        </button>

        {' '}

        <Link
          to="/gestao/obras"
          className="admin-secondary"
        >
          Voltar para obras
        </Link>
      </div>
    )
  }

  if (!dados || String(dados.obra.id) !== id) {
    return <p role="status">Carregando obra...</p>
  }

  const { obra, publica, opcoes } = dados

  const orcamento = publica.orcamento
  const cronograma = publica.cronograma

  const status = publica.status

  const dias = diasParaPrazo(
    cronograma?.previsao_conclusao
  )

  const textoPrazo =
    status === 'concluida'
      ? 'Finalizada'
      : dias == null
        ? 'Sem prazo'
        : dias < 0
          ? `${Math.abs(dias)} em atraso`
          : dias === 0
            ? 'Vence hoje'
            : `${dias} dias`

  function seletor(campo, lista, obrigatorio = false) {
    return (
      <select
        {...propriedades(campo)}
        required={obrigatorio}
      >
        <option value="">
          {obrigatorio ? 'Selecione...' : 'Não informado'}
        </option>

        {lista.map(item => (
          <option value={item.id} key={item.id}>
            {item.nome}
            {item.uf ? ` - ${item.uf}` : ''}
          </option>
        ))}
      </select>
    )
  }

  return (
    <section className="detalhe-page">

      {/* CABECALHO */}

      <div className="admin-page-heading detalhe-heading">
        <div>
          <h1>{obra.nome}</h1>

          <p>{obra.descricao || 'Sem descrição.'}</p>

          <span className={`obra-status ${status}`}>
            {statusLabels[status]}
          </span>
        </div>

        <Link
          to="/gestao/obras/nova"
          className="admin-primary"
        >
          <Plus size={18} />
          Nova obra
        </Link>
      </div>

      {sucesso && (
        <p className="detalhe-sucesso" role="status">
          {sucesso}
        </p>
      )}

      {/* PROGRESSO FISICO */}

      <article className="detalhe-card">
        <div className="detalhe-section-top">
          <h2>Progresso físico da obra</h2>

          <strong className="detalhe-blue">
            {percentual(obra.progresso_fisico)}
          </strong>
        </div>

        <Barra
          valor={obra.progresso_fisico}
          cor={cores[status]}
        />

        <dl className="detalhe-info">
          <Informacao
            titulo="Localização"
            valor={[
              obra.bairro,
              publica.municipio,
              publica.uf,
            ].filter(Boolean).join(' - ')}
          />

          <Informacao
            titulo="Responsável"
            valor={nomeReferencia(
              opcoes.responsaveis,
              obra.responsavel_id
            )}
          />

          <Informacao
            titulo="Órgão"
            valor={nomeReferencia(
              opcoes.secretarias,
              obra.secretaria_id
            )}
          />

          <Informacao
            titulo="Empresa contratada"
            valor={nomeReferencia(
              opcoes.empresas,
              obra.empresa_id
            )}
          />

          <Informacao
            titulo="Data de início"
            valor={dataBR(cronograma?.data_inicio)}
          />

          <Informacao
            titulo="Previsão de conclusão"
            valor={dataBR(cronograma?.previsao_conclusao)}
          />

          <Informacao
            titulo="Categoria"
            valor={publica.categoria}
          />

          <Informacao
            titulo="Código da obra"
            valor={obra.codigo}
          />
        </dl>
      </article>

      {/* RESUMO FINANCEIRO */}

      <article className="detalhe-card">
        <h2>Resumo financeiro</h2>

        <div className="detalhe-finance-grid">
          <div className="detalhe-tile detalhe-budget">
            <small>Orçamento previsto</small>

            <strong>
              {moeda(orcamento?.valor_previsto)}
            </strong>
          </div>

          <div className="detalhe-tile detalhe-executado">
            <small>Valor executado</small>

            <strong>
              {moeda(orcamento?.valor_executado)}
            </strong>
          </div>

          <div className="detalhe-tile detalhe-saldo">
            <small>Saldo</small>

            <strong className={
              Number(orcamento?.saldo_restante) < 0
                ? 'detalhe-red'
                : ''
            }>
              {moeda(orcamento?.saldo_restante)}
            </strong>
          </div>
        </div>

        <div className="detalhe-finance-label">
          <span>Execução financeira</span>

          <strong>
            {percentual(orcamento?.percentual_executado)}
          </strong>
        </div>

        <Barra
          valor={orcamento?.percentual_executado}
          cor={
            Number(orcamento?.percentual_executado) > 100
              ? '#dc3535'
              : '#16a34a'
          }
        />
      </article>

      {/* INDICADORES */}

      <div className="detalhe-stats">
        <article>
          <strong className="detalhe-blue">
            {percentual(obra.progresso_fisico)}
          </strong>

          <span>Progresso físico</span>
        </article>

        <article>
          <strong className="detalhe-green">
            {percentual(orcamento?.percentual_executado)}
          </strong>

          <span>Progresso financeiro</span>
        </article>

        <article>
          <strong className={
            status === 'concluida'
              ? 'detalhe-green'
              : dias !== null && dias < 0
                ? 'detalhe-red'
                : 'detalhe-blue'
          }>
            {textoPrazo}
          </strong>

          <span>Prazo</span>
        </article>
      </div>

      {/* ACOES */}

      <div className="detalhe-actions">
        <Link
          to="/gestao/obras"
          className="admin-secondary"
        >
          <ArrowLeft size={15} />
          Voltar para obras
        </Link>

        <button
          className={`detalhe-action-btn ${modo === 'editar' ? 'ativo' : ''}`}
          aria-pressed={modo === 'editar'}
          disabled={salvando}
          onClick={() =>
            modo === 'editar'
              ? fecharFormulario()
              : abrirFormulario('editar')
          }
        >
          <Pencil size={15} />
          Editar obra
        </button>

        <button
          className={`detalhe-action-btn ${modo === 'progresso' ? 'ativo' : ''}`}
          aria-pressed={modo === 'progresso'}
          disabled={salvando}
          onClick={() =>
            modo === 'progresso'
              ? fecharFormulario()
              : abrirFormulario('progresso')
          }
        >
          Atualizar progresso
        </button>

        <button
          className={`detalhe-action-btn ${modo === 'orcamento' ? 'ativo' : ''}`}
          aria-pressed={modo === 'orcamento'}
          disabled={salvando}
          onClick={() =>
            modo === 'orcamento'
              ? fecharFormulario()
              : abrirFormulario('orcamento')
          }
        >
          Orçamento
        </button>

        <button
          className={`detalhe-action-btn ${modo === 'cronograma' ? 'ativo' : ''}`}
          aria-pressed={modo === 'cronograma'}
          disabled={salvando}
          onClick={() =>
            modo === 'cronograma'
              ? fecharFormulario()
              : abrirFormulario('cronograma')
          }
        >
          Cronograma
        </button>

        {usuario.perfil === 'administrador' && (
          <button
            className="detalhe-excluir"
            disabled={salvando}
            onClick={excluir}
          >
            <Trash2 size={15} />
            Excluir
          </button>
        )}
      </div>

      {erro && !modo && (
        <p className="detalhe-erro" role="alert">
          {erro}
        </p>
      )}

      {/* FORMULARIOS DE GERENCIAMENTO */}

      {modo && (
        <article className="detalhe-card detalhe-editor">
          <h2>
            {{
              editar: 'Editar informações da obra',
              progresso: 'Atualizar progresso',
              orcamento: 'Atualizar orçamento',
              cronograma: 'Atualizar cronograma',
            }[modo]}
          </h2>

          <form onSubmit={salvar}>
            <fieldset disabled={salvando}>

              {/* FORMULARIO DE EDICAO */}

              {modo === 'editar' && (
                <div className="detalhe-form-grid">
                  <Campo titulo="Nome da obra">
                    <input
                      {...propriedades('nome')}
                      maxLength={150}
                      required
                    />
                  </Campo>

                  <Campo titulo="Código">
                    <input
                      {...propriedades('codigo')}
                      readOnly
                    />
                  </Campo>

                  <Campo titulo="Categoria">
                    {seletor(
                      'categoria_id',
                      opcoes.categorias,
                      true
                    )}
                  </Campo>

                  <Campo titulo="Município">
                    {seletor(
                      'municipio_id',
                      opcoes.municipios,
                      true
                    )}
                  </Campo>

                  <Campo titulo="Bairro">
                    <input {...propriedades('bairro')} />
                  </Campo>

                  <Campo titulo="Endereço">
                    <input {...propriedades('endereco')} />
                  </Campo>

                  <Campo titulo="Secretaria">
                    {seletor(
                      'secretaria_id',
                      opcoes.secretarias
                    )}
                  </Campo>

                  <Campo titulo="Responsável">
                    {seletor(
                      'responsavel_id',
                      opcoes.responsaveis
                    )}
                  </Campo>

                  <Campo titulo="Empresa">
                    {seletor(
                      'empresa_id',
                      opcoes.empresas
                    )}
                  </Campo>

                  <label className="detalhe-checkbox">
                    <input
                      type="checkbox"
                      name="destaque"
                      checked={Boolean(formulario.destaque)}
                      onChange={alterar}
                    />

                    Destacar no portal público
                  </label>

                  <div className="detalhe-full">
                    <Campo titulo="Descrição">
                      <textarea
                        {...propriedades('descricao')}
                        maxLength={1000}
                      />
                    </Campo>
                  </div>
                </div>
              )}

              {/* FORMULARIO DE PROGRESSO */}

              {modo === 'progresso' && (
                <>
                  {!orcamento && (
                    <p className="detalhe-erro">
                      Cadastre o orçamento antes de atualizar
                      o progresso.
                    </p>
                  )}

                  <div className="detalhe-form-grid">
                    <Campo titulo="Status da obra">
                      <select
                        {...propriedades('status')}
                        required
                      >
                        <option value="planejada">
                          Planejada
                        </option>

                        <option value="andamento">
                          Em andamento
                        </option>

                        <option value="concluida">
                          Concluída
                        </option>
                      </select>
                    </Campo>

                    <Campo titulo="Progresso físico (%)">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        {...propriedades('progresso_fisico')}
                        required
                      />
                    </Campo>

                    <Campo titulo="Valor total executado (R$)">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        {...propriedades('valor_executado')}
                        required
                      />
                    </Campo>

                    <div className="detalhe-full">
                      <Campo titulo="Observação da atualização">
                        <textarea
                          {...propriedades('observacao')}
                          maxLength={2000}
                          placeholder="Descreva o avanço da obra..."
                        />
                      </Campo>
                    </div>
                  </div>
                </>
              )}

              {/* FORMULARIO DE ORCAMENTO */}

              {modo === 'orcamento' && (
                <Campo titulo="Orçamento previsto (R$)">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max="9999999999.99"
                    {...propriedades('valor_previsto')}
                    required
                  />
                </Campo>
              )}

              {/* FORMULARIO DE CRONOGRAMA */}

              {modo === 'cronograma' && (
                <div className="detalhe-form-grid">
                  <Campo titulo="Data de início">
                    <input
                      type="date"
                      {...propriedades('data_inicio')}
                      required
                    />
                  </Campo>

                  <Campo titulo="Previsão de conclusão">
                    <input
                      type="date"
                      min={formulario.data_inicio}
                      {...propriedades('previsao_conclusao')}
                      required
                    />
                  </Campo>
                </div>
              )}

              {erro && (
                <p className="detalhe-erro" role="alert">
                  {erro}
                </p>
              )}

              {/* BOTOES DO FORMULARIO */}

              <div className="detalhe-form-actions">
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={fecharFormulario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="admin-primary"
                  disabled={
                    salvando ||
                    (modo === 'progresso' && !orcamento)
                  }
                >
                  {salvando
                    ? 'Salvando...'
                    : 'Salvar alterações'}
                </button>
              </div>
            </fieldset>
          </form>
        </article>
      )}

      
      {/* FOTOGRAFIA DA OBRA */}

      <FotoObra
        key={obra.id}
        obraId={obra.id}
        token={token}
        sair={sair}
      />

      {/* HISTORICO DE ATUALIZACOES */}

      <HistoricoObra
        key={`${id}-${revisao}`}
        obraId={obra.id}
        token={token}
        sair={sair}
      />

    </section>
  )
}

