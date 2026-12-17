import { FormEvent, useState } from 'react'
import { Account, createId, getAccounts, hashPassword, isStrongPassword, passwordPolicyMessage, saveAccounts } from '../auth'

export default function Admin() {
  const [tab, setTab] = useState<'create' | 'users'>('create')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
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
    if (!isStrongPassword(form.password)) return setError(passwordPolicyMessage)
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

  function startEditing(account: Account) {
    setEditingId(account.id)
    setEditForm({ firstName: account.firstName, lastName: account.lastName, email: account.email, password: '', confirmPassword: '' })
    setError('')
    setSuccess('')
  }

  async function saveEditedUser(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const email = editForm.email.trim().toLowerCase()
    if (getAccounts().some((account) => account.id !== editingId && account.email.toLowerCase() === email)) {
      setError('Já existe uma conta com este e-mail.')
      return
    }
    if (editForm.password || editForm.confirmPassword) {
      if (!isStrongPassword(editForm.password)) return setError(passwordPolicyMessage)
      if (editForm.password !== editForm.confirmPassword) return setError('A confirmação da nova senha não corresponde.')
    }
    const passwordHash = editForm.password ? await hashPassword(editForm.password) : undefined
    const updated = getAccounts().map((account) => account.id === editingId
      ? {
          ...account,
          firstName: editForm.firstName.trim(),
          lastName: editForm.lastName.trim(),
          email,
          ...(passwordHash ? { passwordHash } : {}),
        }
      : account)
    saveAccounts(updated)
    setAccounts(updated)
    setEditingId(null)
    setSuccess('Conta atualizada com sucesso.')
  }

  function removeUser(account: Account) {
    if (account.role !== 'user') return
    if (!window.confirm(`Remover o usuário ${account.firstName} ${account.lastName}?`)) return
    const updated = getAccounts().filter((item) => item.id !== account.id)
    saveAccounts(updated)
    setAccounts(updated)
    setSuccess('Usuário removido com sucesso.')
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
          {error && <div className="alert">{error}</div>}
          {success && <div className="notice">{success}</div>}
          {accounts.map((account) => (
            <div key={account.id}>
              {editingId === account.id ? (
                <form className="edit-account" onSubmit={saveEditedUser}>
                  <div className="form-grid">
                    <label>Nome<input className="input" value={editForm.firstName} onChange={(event) => setEditForm({ ...editForm, firstName: event.target.value })} required /></label>
                    <label>Sobrenome<input className="input" value={editForm.lastName} onChange={(event) => setEditForm({ ...editForm, lastName: event.target.value })} required /></label>
                    <label className="span-two">E-mail<input className="input" type="email" value={editForm.email} onChange={(event) => setEditForm({ ...editForm, email: event.target.value })} required /></label>
                    {account.role === 'user' && (
                      <>
                        <label>Nova senha (opcional)<input className="input" type="password" value={editForm.password} onChange={(event) => setEditForm({ ...editForm, password: event.target.value })} /></label>
                        <label>Confirmar senha<input className="input" type="password" value={editForm.confirmPassword} onChange={(event) => setEditForm({ ...editForm, confirmPassword: event.target.value })} /></label>
                      </>
                    )}
                  </div>
                  <div className="account-actions">
                    <button className="btn" type="submit">Salvar</button>
                    <button className="btn ghost" type="button" onClick={() => setEditingId(null)}>Cancelar</button>
                  </div>
                </form>
              ) : (
                <div className="account-row">
                  <div><b>{account.firstName} {account.lastName}</b><span>{account.email}</span></div>
                  <div className="account-actions">
                    <span className="badge">{account.role === 'admin' ? 'Administrador' : 'Usuário'}</span>
                    {account.role === 'user' && <button className="btn ghost" onClick={() => startEditing(account)}>Alterar</button>}
                    {account.role === 'user' && <button className="btn danger" onClick={() => removeUser(account)}>Remover</button>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
