import { FormEvent, useState } from 'react'
import { createId, getAccounts, hashPassword, saveAccounts } from '../auth'

export default function Admin() {
  const [tab, setTab] = useState<'create' | 'users'>('create')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [accounts, setAccounts] = useState(getAccounts)

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function createUser(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (form.password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres.')
    if (form.password !== form.confirmPassword) return setError('A confirmação da senha não corresponde.')
    const email = form.email.trim().toLowerCase()
    if (getAccounts().some((account) => account.email.toLowerCase() === email)) return setError('Já existe uma conta com este e-mail.')
    const account = {
      id: createId(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email,
      passwordHash: await hashPassword(form.password),
      role: 'user' as const,
      createdAt: new Date().toISOString(),
    }
    const updated = [...getAccounts(), account]
    saveAccounts(updated)
    setAccounts(updated)
    setForm({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
    setSuccess('Conta de usuário criada com sucesso.')
  }

  return (
    <div className="stack">
      <h1>Administração</h1>
      <div className="tabs">
        <button className={`tab ${tab === 'create' ? 'active' : ''}`} onClick={() => setTab('create')}>Criar acesso</button>
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Contas</button>
      </div>
      {tab === 'create' && (
        <form className="card admin-form" onSubmit={createUser}>
          <h3>Criar conta de usuário</h3>
          <div className="form-grid">
            <label>Nome<input className="input" value={form.firstName} onChange={(event) => update('firstName', event.target.value)} required /></label>
            <label>Sobrenome<input className="input" value={form.lastName} onChange={(event) => update('lastName', event.target.value)} required /></label>
            <label className="span-two">E-mail<input className="input" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required /></label>
            <label>Senha<input className="input" type="password" value={form.password} onChange={(event) => update('password', event.target.value)} required /></label>
            <label>Confirmar senha<input className="input" type="password" value={form.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} required /></label>
          </div>
          {error && <div className="alert">{error}</div>}
          {success && <div className="notice">{success}</div>}
          <button className="btn" type="submit">Criar acesso</button>
        </form>
      )}
      {tab === 'users' && (
        <div className="card admin-list">
          <h3>Contas cadastradas</h3>
          {accounts.map((account) => (
            <div className="account-row" key={account.id}>
              <div><b>{account.firstName} {account.lastName}</b><span>{account.email}</span></div>
              <span className="badge">{account.role === 'admin' ? 'Administrador' : 'Usuário'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
