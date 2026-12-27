import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { isStrongPassword, passwordPolicyMessage, signUp, supabase } from '../auth'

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
    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim()
    const { data, error: signUpError } = await signUp(form.email, form.password, fullName)
    if (signUpError) return setError(signUpError.message)
    if (!data.session) return setError('Cadastro realizado. Confirme o e-mail e entre para concluir a configuração.')
    const { error: claimError } = await supabase.rpc('claim_first_admin')
    if (claimError) return setError(claimError.message)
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
