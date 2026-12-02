
import { useRef, useState } from 'react'
import {
  Camera,
  ImageOff,
  Trash2,
  Upload,
  LoaderCircle,
} from 'lucide-react'

import axios from 'axios'

import '../styles/FotoObra.css'

const LIMITE = 8 * 1024 * 1024

export function FotoPublica({ obraId, versao = 0 }) {
  const [estado, setEstado] = useState('carregando')

  return (
    <div className="foto-quadro">
      {estado !== 'carregada' && (
        <div className="foto-placeholder">
          {estado === 'carregando' ? (
            <>
              <LoaderCircle
                size={28}
                className="foto-spinner"
              />

              <span>Carregando fotografia...</span>
            </>
          ) : (
            <>
              <ImageOff size={34} />

              <span>
                Fotografia não disponível
              </span>
            </>
          )}
        </div>
      )}

      {estado !== 'indisponivel' && (
        <img
          className={
            estado === 'carregada'
              ? 'foto-imagem visivel'
              : 'foto-imagem'
          }
          src={`/api/publico/obras/${obraId}/foto?v=${versao}`}
          alt="Fotografia do local da obra"
          decoding="async"
          onLoad={() => setEstado('carregada')}
          onError={() => setEstado('indisponivel')}
        />
      )}
    </div>
  )
}

export default function FotoObra({
  obraId,
  token,
  sair,
}) {
  const arquivoRef = useRef(null)

  const [ocupado, setOcupado] = useState(false)
  const [versao, setVersao] = useState(0)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  function tratarErro(error) {
    if (error.response?.status === 401) {
      sair()
      return
    }

    const detalhe = error.response?.data?.detail

    setErro(
      typeof detalhe === 'string'
        ? detalhe
        : 'Não foi possível realizar a operação.'
    )
  }

  async function enviarFoto(event) {
    const arquivo = event.target.files?.[0]

    event.target.value = ''

    if (!arquivo || ocupado) return

    setErro('')
    setSucesso('')

    if (
      !['image/jpeg', 'image/png', 'image/webp']
        .includes(arquivo.type)
    ) {
      setErro('Selecione uma imagem JPG, PNG ou WEBP.')
      return
    }

    if (arquivo.size > LIMITE) {
      setErro('A imagem deve possuir até 8 MB.')
      return
    }

    setOcupado(true)

    try {
      await axios.put(
        `/api/obras/${obraId}/foto`,
        arquivo,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': arquivo.type,
          },
          timeout: 60000,
        }
      )

      setVersao(anterior => anterior + 1)

      setSucesso('Fotografia salva com sucesso!')

    } catch (error) {
      tratarErro(error)

    } finally {
      setOcupado(false)
    }
  }

  async function removerFoto() {
    if (ocupado) return

    const confirmado = window.confirm(
      'Deseja remover a fotografia desta obra?'
    )

    if (!confirmado) return

    setErro('')
    setSucesso('')
    setOcupado(true)

    try {
      await axios.delete(
        `/api/obras/${obraId}/foto`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 15000,
        }
      )

      setVersao(anterior => anterior + 1)

      setSucesso('Fotografia removida com sucesso!')

    } catch (error) {
      tratarErro(error)

    } finally {
      setOcupado(false)
    }
  }

  return (
    <article className="foto-card">
      <div className="foto-heading">
        <Camera size={21} />

        <h2>Fotografia da obra</h2>
      </div>

      <p className="foto-descricao">
        Adicione uma fotografia atual do local da obra.
        Ela ficará disponível na consulta pública.
      </p>

      <div className="foto-admin-preview">
        <FotoPublica
          key={`${obraId}-${versao}`}
          obraId={obraId}
          versao={versao}
        />
      </div>

      <input
        ref={arquivoRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={enviarFoto}
        disabled={ocupado}
        hidden
      />

      <div className="foto-actions">
        <button
          type="button"
          className="foto-btn foto-btn-enviar"
          disabled={ocupado}
          onClick={() => arquivoRef.current?.click()}
        >
          {ocupado ? (
            <LoaderCircle
              size={17}
              className="foto-spinner"
            />
          ) : (
            <Upload size={17} />
          )}

          {ocupado
            ? 'Processando...'
            : 'Enviar ou alterar fotografia'}
        </button>

        <button
          type="button"
          className="foto-btn foto-btn-remover"
          disabled={ocupado}
          onClick={removerFoto}
        >
          <Trash2 size={17} />

          Remover fotografia
        </button>
      </div>

      <small className="foto-ajuda">
        Formatos JPG, PNG ou WEBP. Tamanho máximo: 8 MB.
      </small>

      {erro && (
        <p className="foto-alerta erro" role="alert">
          {erro}
        </p>
      )}

      {sucesso && (
        <p className="foto-alerta sucesso" role="status">
          {sucesso}
        </p>
      )}
    </article>
  )
}
