import { useEffect, useState } from 'react'
import { supabase, type Profile } from '../auth'

export default function Admin() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  async function changeRole(profile: Profile, role: 'admin' | 'user') {
    setError('')
    setSuccess('')
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', profile.id)
    if (updateError) return setError(updateError.message)
    setSuccess('Permissão atualizada.')
    loadProfiles()
  }

  return (
    <div className="stack">
      <h1>Administração</h1>
      <div className="card admin-list">
        <h3>Contas cadastradas</h3>
        <p className="muted">Novas contas devem ser criadas pelo fluxo de cadastro ou por convite administrativo no Supabase.</p>
        {error && <div className="alert">{error}</div>}
        {success && <div className="notice">{success}</div>}
        {profiles.map((profile) => (
          <div className="account-row" key={profile.id}>
            <div>
              <b>{profile.full_name || 'Sem nome'}</b>
              <span>{('email' in profile ? (profile as Profile & { email?: string }).email : '') || profile.id}</span>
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
    </div>
  )
}
