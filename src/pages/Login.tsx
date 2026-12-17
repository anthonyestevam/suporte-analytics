import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAccounts, hashPassword, setSession } from '../auth'

export default function Login({ onAuthenticated }: { onAuthenticated: () => void }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const passwordHash = await hashPassword(password)
    const account = getAccounts().find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.passwordHash === passwordHash)
    setSubmitting(false)
    if (!account) {
      setError('Login ou senha inválidos.')
      return
    }
    setSession(account.id)
    onAuthenticated()
    navigate(account.role === 'admin' ? '/admin' : '/', { replace: true })
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Entrar</h1>
        <p className="muted">Acesse sua conta do Suporte Analytics.</p>
        <label>Login (e-mail)<input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label>
        <label>Senha<input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>
        {error && <div className="alert">{error}</div>}
        <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </main>
  )
}
