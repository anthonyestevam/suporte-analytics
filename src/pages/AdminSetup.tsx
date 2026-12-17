import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createId, hashPassword, isStrongPassword, passwordPolicyMessage, saveAccounts, setSession } from '../auth'

export default function AdminSetup({ onAuthenticated }: { onAuthenticated: () => void }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (!isStrongPassword(form.password)) return setError(passwordPolicyMessage)
    if (form.password !== form.confirmPassword) return setError('A confirmação da senha não corresponde.')
    const account = {
      id: createId(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim().toLowerCase(),
      passwordHash: await hashPassword(form.password),
      role: 'admin' as const,
      createdAt: new Date().toISOString(),
    }
    saveAccounts([account])
    setSession(account.id)
    onAuthenticated()
    navigate('/', { replace: true })
  }

  return (
    <main className="auth-page">
      <form className="auth-card auth-card-wide" onSubmit={submit}>
        <h1>Configurar administrador</h1>
        <p className="muted">Este é o primeiro acesso. Cadastre a conta principal.</p>
        <div className="form-grid">
          <label>Nome<input className="input" value={form.firstName} onChange={(event) => update('firstName', event.target.value)} required /></label>
          <label>Sobrenome<input className="input" value={form.lastName} onChange={(event) => update('lastName', event.target.value)} required /></label>
          <label className="span-two">E-mail<input className="input" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required autoComplete="username" /></label>
          <label>Senha<input className="input" type="password" value={form.password} onChange={(event) => update('password', event.target.value)} required autoComplete="new-password" /></label>
          <label>Confirmar senha<input className="input" type="password" value={form.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} required autoComplete="new-password" /></label>
        </div>
        {error && <div className="alert">{error}</div>}
        <button className="btn" type="submit">Criar administrador</button>
      </form>
    </main>
  )
}
