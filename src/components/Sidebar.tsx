import './Sidebar.css'

interface SidebarProps {
  onNewChat: () => void
}

function Sidebar({ onNewChat }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <svg
          className="sidebar__logo"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.52 17.34c-.24.36-.66.48-1.02.24-2.82-1.74-6.36-2.1-10.56-1.14-.42.12-.78-.18-.9-.54-.12-.42.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02zm1.44-3.3c-.3.42-.84.6-1.26.3-3.24-1.98-8.16-2.58-11.94-1.38-.48.12-1.02-.12-1.14-.6-.12-.48.12-1.02.6-1.14 4.38-1.32 9.78-.66 13.5 1.62.36.18.6.78.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.1 9.3c-.6.18-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.32-1.32 11.34-1.02 15.72 1.56.54.3.72 1.02.42 1.56-.3.48-1.02.66-1.56.36z" />
        </svg>
        <div>
          <h1 className="sidebar__title">Spotify Suporte</h1>
          <span className="sidebar__subtitle">Assistente virtual</span>
        </div>
      </div>

      <button type="button" className="sidebar__new-chat" onClick={onNewChat}>
        <span aria-hidden="true">+</span> Nova conversa
      </button>

      <footer className="sidebar__footer">
        Agente RAG · Central de Ajuda do Spotify
      </footer>
    </aside>
  )
}

export default Sidebar
