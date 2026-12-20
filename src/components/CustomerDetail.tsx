import type { ReactNode } from 'react'
import type { Customer } from '../types'
import { financialLabel, fmtDate, onuLabel, reasonLabel, signalAnalysis } from '../lib/diagnostics'

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card"><h3>{title}</h3>{children}</section>
)
const Row = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="row"><span>{k}</span><b>{v}</b></div>
)

export default function CustomerDetail({ c, onBack }: { c: Customer; onBack: () => void }) {
  const sig = signalAnalysis(c.rxOnu, c.rxOlt)
  const noLight = c.onuStatus === 'los'
  const reasons = c.disconnects.reduce<Record<string, number>>((a, d) => ({ ...a, [d.reason]: (a[d.reason] ?? 0) + 1 }), {})

  return (
    <div className="stack">
      <button className="back-link" onClick={onBack}>‹ Voltar à lista</button>
      <div className="detail-heading">
        <div><h1>{c.name}</h1><p className="muted">Login PPPoE: {c.login}</p></div>
        <span className={`badge detail-status ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span>
      </div>

      {noLight && <div className="alert detail-alert" role="alert"><b>Sem sinal da ONU</b><span>Equipamento identificado como LOS. Verifique fibra, conector e energia.</span></div>}

      <div className="grid">
        <Card title="Situação atual">
          <Row k="Equipamento" v={onuLabel[c.onuStatus]} />
          <Row k="Financeiro" v={financialLabel[c.financial]} />
          <Row k="PPPoE" v={c.pppoe.authenticated ? 'Autenticado' : 'Não autenticado'} />
        </Card>

        <Card title="Sinal óptico">
          {noLight ? <p className="muted">Sem leitura: ONU sem sinal (LOS).</p> : (
            <>
              <Row k="Rx ONU" v={`${c.rxOnu} dBm`} />
              <Row k="Rx OLT" v={`${c.rxOlt} dBm`} />
              <Row k="Diferença" v={`${sig.diff.toFixed(1)} dB`} />
              {sig.altered
                ? <div className="alert" role="alert"><b>Sinal alterado</b>{sig.reasons.map((r) => <div key={r}>{r}</div>)}</div>
                : <span className="badge ok">Sinal normal</span>}
            </>
          )}
        </Card>

        <Card title="Plano e rede">
          <Row k="Plano" v={c.plan} />
          <Row k="OLT" v={`${c.olt} · PON ${c.ponPort}`} />
          <Row k="Pool de IP" v={c.ipPool} />
        </Card>

        <Card title="Situação financeira">
          <span className={`badge ${c.financial}`}>{financialLabel[c.financial]}</span>
          <p className="muted">{c.financialNote}</p>
        </Card>

        <Card title="Equipamento do cliente">
          <span className={`badge ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span>
          {c.pppoe.authenticated && c.equipmentUrl ? (
            <>
              <a className="btn" href={c.equipmentUrl} target="_blank" rel="noreferrer">Acessar equipamento ↗</a>
              <p className="muted">{c.equipmentUrl}</p>
            </>
          ) : (
            <p className="muted">IP de acesso indisponível: sem sessão PPPoE autenticada.</p>
          )}
        </Card>

        <Card title="Autenticação PPPoE">
          {c.pppoe.authenticated ? (
            <>
              <span className="badge ok">Autenticado</span>
              <Row k="IP de conexão" v={c.pppoe.ip} />
              <Row k="Conectado desde" v={fmtDate(c.pppoe.since!)} />
            </>
          ) : (
            <><span className="badge los">Não autenticado</span><p className="muted">Sem sessão PPPoE ativa.</p></>
          )}
        </Card>

        <Card title="Desautenticações">
          {c.disconnects.length === 0 ? <p className="muted">Nenhuma registrada nas últimas 48 h.</p> : (
            <>
              {Object.entries(reasons).map(([r, n]) => (
                <div key={r} className="reason"><b>{r} · {n}x</b><span className="muted">{reasonLabel[r as keyof typeof reasonLabel]}</span></div>
              ))}
              <details><summary>Histórico</summary>
                {c.disconnects.map((d, i) => <Row key={i} k={fmtDate(d.at)} v={d.reason} />)}
              </details>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
