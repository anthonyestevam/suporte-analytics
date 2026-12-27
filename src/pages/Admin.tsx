import { FormEvent, useEffect, useState } from 'react'
import { isStrongPassword, passwordPolicyMessage, supabase, type Profile } from '../auth'

export default function Admin() {
  const [tab, setTab] = useState<'create' | 'users'>('create')
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  async function loadProfiles() {
    const { data, error: loadError } = await supabase
      .from('profiles')
      .select('id, full_name, role, created_at, email')
      .order('created_at')
    if (loadError) setError(loadError.message)
    else setProfiles((data || []) as Profile[])
  }

  useEffect(() => {
    loadProfiles()
  }, [])

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function createUser(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!isStrongPassword(form.password)) return setError(passwordPolicyMessage)
    if (form.password !== form.confirmPassword) return setError('A confirmação da senha não corresponde.')

    setSubmitting(true)
    const { data, error: invokeError } = await supabase.functions.invoke('create-user', {
      body: {
        email: form.email.trim(),
        password: form.password,
        fullName: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
      },
    })
    setSubmitting(false)

    if (invokeError) {
      setError(invokeError.message)
      return
    }
    if (data?.error) {
      setError(data.error)
      return
    }

    setForm({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
    setSuccess('Conta criada com sucesso.')
    await loadProfiles()
  }

  async function changeRole(profile: Profile, role: 'admin' | 'user') {
    setError('')
    setSuccess('')
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', profile.id)
    if (updateError) return setError(updateError.message)
    setSuccess('Permissão atualizada.')
    await loadProfiles()
  }

  return (
    <div className="stack">
      <h1>Administração</h1>
      <div className="tabs">
        <button className={`tab ${tab === 'create' ? 'active' : ''}`} type="button" onClick={() => setTab('create')}>
          Criar acesso
        </button>
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} type="button" onClick={() => setTab('users')}>
          Contas
        </button>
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
          <button className="btn" type="submit" disabled={submitting}>{submitting ? 'Criando...' : 'Criar acesso'}</button>
        </form>
      )}

      {tab === 'users' && (
        <div className="card admin-list">
          <h3>Contas cadastradas</h3>
          {error && <div className="alert">{error}</div>}
          {success && <div className="notice">{success}</div>}
          {profiles.map((profile) => (
            <div className="account-row" key={profile.id}>
              <div>
                <b>{profile.full_name || 'Sem nome'}</b>
                <span>{profile.email || profile.id}</span>
              </div>
              <div className="account-actions">
                <select
                  className="input"
                  value={profile.role}
                  onChange={(event) => changeRole(profile, event.target.value as 'admin' | 'user')}
                >
                  <option value="user">Usuário</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
