import { useState } from 'react'

const profiles = [
  { role: 'Organizador', email: 'organizador@agenda.test' },
  { role: 'Curador', email: 'curador@agenda.test' },
  { role: 'Administrador', email: 'admin@agenda.test' },
]

export default function LoginModal({ onClose, onSubmit, onRegister, onClearError, error }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState(profiles[0].email)
  const [password, setPassword] = useState('password')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const generalError = error?.message || (typeof error === 'string' ? error : '')
  const fieldError = (name) => error?.fields?.[name]?.[0] || ''

  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <button className="close" onClick={onClose} aria-label="Fechar">×</button>
        <span className="eyebrow">{mode === 'login' ? 'ACESSO À PLATAFORMA' : 'CADASTRO DE ORGANIZADOR'}</span>
        <h2 id="login-title">{mode === 'login' ? 'Bem-vindo!' : 'Crie sua conta'}</h2>
        <p>{mode === 'login' ? 'Entre com sua conta para acessar o painel.' : 'Cadastre-se para divulgar eventos em Campo Grande.'}</p>
        {mode === 'login' && <div className="profile-choices">
          {profiles.map((profile) => (
            <button className={`profile-button ${email === profile.email ? 'selected' : ''}`} key={profile.email} onClick={() => { setEmail(profile.email); setPassword('password') }}>
              {profile.role}<span>→</span>
            </button>
          ))}
        </div>}
        <form className="login-form" onSubmit={(event) => {
          event.preventDefault()
          if (mode === 'login') onSubmit(email, password)
          else onRegister({ name, email, password, password_confirmation: passwordConfirmation })
        }}>
          {mode === 'register' && <label>Nome<input type="text" value={name} onChange={(event) => setName(event.target.value)} required maxLength="150" autoComplete="name" />{fieldError('name') && <span className="field-error">{fieldError('name')}</span>}</label>}
          <label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />{fieldError('email') && <span className="field-error">{fieldError('email')}</span>}</label>
          <label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={mode === 'register' ? 8 : undefined} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />{fieldError('password') && <span className="field-error">{fieldError('password')}</span>}</label>
          {mode === 'register' && <label>Confirmar senha<input type="password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} required minLength="8" autoComplete="new-password" />{fieldError('password_confirmation') && <span className="field-error">{fieldError('password_confirmation')}</span>}</label>}
          {generalError && <p className="form-error">{generalError}</p>}
          <button className="btn btn-dark" type="submit">{mode === 'login' ? 'Entrar' : 'Criar conta de organizador'}</button>
        </form>
        <button className="text-button registration-switch" onClick={() => {
          const nextMode = mode === 'login' ? 'register' : 'login'
          setMode(nextMode)
          setEmail(nextMode === 'login' ? profiles[0].email : '')
          setName('')
          setPassword('')
          setPasswordConfirmation('')
          onClearError()
        }}>
          {mode === 'login' ? 'Quero me cadastrar como organizador' : 'Já tenho uma conta. Entrar'}
        </button>
        {mode === 'login' && <small className="demo-hint">Contas de demonstração: senha <b>password</b>.</small>}
      </section>
    </div>
  )
}
