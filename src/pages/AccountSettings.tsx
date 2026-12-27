import { FormEvent, useEffect, useState } from 'react'
import { isStrongPassword, passwordPolicyMessage, supabase, updatePassword } from '../auth'

export default function AccountSettings() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setEmail(data.user?.email || '')
      if (data.user) {
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', data.user.id).single()
        setName(profile?.full_name || '')
      }
    })
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!isStrongPassword(password)) return setError(passwordPolicyMessage)
    if (password !== confirmPassword) return setError('A confirmação da nova senha não corresponde.')

    const { error: passwordError } = await updatePassword(password)
    if (passwordError) return setError(passwordError.message)
    setPassword('')
    setConfirmPassword('')
    setSuccess('Senha alterada com sucesso.')
  }

  async function saveName() {
    setError('')
    setSuccess('')
    const { data } = await supabase.auth.getUser()
    if (!data.user) return
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ full_name: name.trim() })
      .eq('id', data.user.id)
    if (updateError) return setError(updateError.message)
    setSuccess('Dados atualizados com sucesso.')
  }

  return (
    <main className="page">
      <div className="card account-settings">
        <h1>Minha conta</h1>
        <p className="muted">{email}</p>
        <label>Nome completo<input className="input" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <button className="btn" type="button" onClick={saveName}>Salvar dados</button>
        <form onSubmit={submit}>
          <h3>Alterar senha</h3>
          <label>Nova senha<input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <label>Confirmar senha<input className="input" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>
          {error && <div className="alert">{error}</div>}
          {success && <div className="notice">{success}</div>}
          <button className="btn" type="submit">Alterar senha</button>
        </form>
      </div>
    </main>
  )
}
