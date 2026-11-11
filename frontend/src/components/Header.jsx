export default function Header({ user, onNavigate, onLogin, onLogout }) {
  return (
    <header className="header">
      <a className="logo" href="#inicio" onClick={(event) => { event.preventDefault(); onNavigate('inicio') }}>
        <span className="logo-mark">✦</span>
        <span><strong>AGENDA CGR</strong><small>CAMPO GRANDE • MS</small></span>
      </a>
      <nav className="main-nav" aria-label="Navegação principal">
        <button onClick={() => onNavigate('inicio')}>Início</button>
        <button onClick={() => onNavigate('agenda')}>Eventos</button>
        <button onClick={() => onNavigate('sobre')}>Sobre</button>
      </nav>
      <div className="header-actions">
        {user ? (
          <>
            <button className="btn btn-outline" onClick={() => onNavigate('painel')}>{user.role === 'administrador' ? 'Meus painéis' : 'Meu painel'}</button>
            <button className="btn btn-dark" onClick={onLogout}>Sair</button>
          </>
        ) : <button className="btn btn-dark" onClick={onLogin}>Entrar</button>}
      </div>
    </header>
  )
}
