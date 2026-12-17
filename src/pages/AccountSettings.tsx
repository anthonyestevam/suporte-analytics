import { FormEvent, useState } from 'react'
import { getAccounts, getSession, hashPassword, saveAccounts } from '../auth'

export default function AccountSettings() {
  const session = getSession()
  const account = getAccounts().find((item) => item.id === session?.accountId)
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!account) return null

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (await hashPassword(currentPassword) !== account.passwordHash) {
      setError('A senha atual está incorreta.')
      return
    }
    if (password.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setError('A confirmação da nova senha não corresponde.')
      return
    }
    const updated = getAccounts().map((item) => item.id === account.id
      ? { ...item, passwordHash: await hashPassword(password) }
      : item)
    saveAccounts(updated)
    setCurrentPassword('')
    setPassword('')
    setConfirmPassword('')
    setSuccess('Senha alterada com sucesso.')
  }

  return (
    <main className="page">
      <form className="card account-settings" onSubmit={submit}>
        <h1>Minha conta</h1>
        <p className="muted">{account.firstName} {account.lastName} · {account.email}</p>
        <h3>Alterar senha</h3>
        <label>Senha atual<input className="input" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
        <label>Nova senha<input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <label>Confirmar nova senha<input className="input" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>
        {error && <div className="alert">{error}</div>}
        {success && <div className="notice">{success}</div>}
        <button className="btn" type="submit">Alterar senha</button>
      </form>
    </main>
  )
}
