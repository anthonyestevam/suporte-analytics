import { useState } from 'react'

export default function Alerts() {
  const [external, setExternal] = useState(() => localStorage.getItem('external-situation') ?? '')
  const [saved, setSaved] = useState(false)

  const saveExternal = () => {
    localStorage.setItem('external-situation', external)
    setSaved(true)
  }

  return (
    <div className="stack">
      <div className="page-heading">
        <div><h1>Alertas</h1><p className="muted">Ocorrências da rede e situações externas</p></div>
      </div>
      <div className="alerts-grid">
        <section className="card">
          <h3>Alertas de rede</h3>
          <div className="alert"><b>Sinal alterado</b><span>Clientes com leitura óptica fora do padrão exigem análise.</span></div>
          <div className="alert"><b>Equipamentos sem sinal</b><span>Verifique ONU/LOS e possíveis rompimentos de fibra.</span></div>
        </section>
        <section className="card">
          <h3>Possível situação externa</h3>
          <label className="external-label">
            Descreva uma ocorrência externa (chuva forte, rompimento, obra, queda de energia...)
            <textarea className="input comment-input" value={external} onChange={(e) => { setExternal(e.target.value); setSaved(false) }} />
          </label>
          <button className="btn" type="button" onClick={saveExternal} disabled={!external.trim()}>Salvar situação</button>
          {saved && <span className="badge ok">Situação externa salva</span>}
        </section>
      </div>
    </div>
  )
}
