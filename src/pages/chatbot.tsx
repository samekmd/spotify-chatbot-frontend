import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import api from '../main'
import Sidebar from '../components/Sidebar'
import './chatbot.css'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
}

interface ConversationResponse {
  response: string
  sources: string[]
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Olá! Sou o assistente de suporte do Spotify. Como posso ajudar você hoje? ' +
    'Você pode perguntar sobre senha, assinatura Premium, pagamentos e muito mais.',
}

function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleNewChat = () => {
    setMessages([WELCOME])
    setInput('')
    setError(null)
    setLoading(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const message = input.trim()
    if (!message || loading) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setError(null)
    setLoading(true)

    try {
      const { data } = await api.post<ConversationResponse>('/conversation', {
        message,
      })

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.response,
          sources: data.sources,
        },
      ])
    } catch (err) {
      console.error(err)
      setError(
        'Não foi possível obter uma resposta. Verifique se a API está rodando em http://127.0.0.1:8000 e tente novamente.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="chatbot">
      <Sidebar onNewChat={handleNewChat} />

      <main className="chat">
        <div className="chat__messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bubble bubble--${msg.role}`}
            >
              <div className="bubble__content">{msg.content}</div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="bubble__sources">
                  <span className="bubble__sources-title">Fontes</span>
                  <ul>
                    {msg.sources.map((src) => (
                      <li key={src}>
                        <a href={src} target="_blank" rel="noreferrer">
                          {src}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="bubble bubble--assistant">
              <div className="typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          {error && <div className="chat__error">{error}</div>}

          <div ref={endRef} />
        </div>

        <form className="chat__form" onSubmit={handleSubmit}>
          <input
            className="chat__input"
            type="text"
            placeholder="Digite sua pergunta sobre o Spotify..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button
            className="chat__send"
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Enviar mensagem"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </form>
      </main>
    </div>
  )
}

export default Chatbot
