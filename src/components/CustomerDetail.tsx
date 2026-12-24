import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import type { Customer } from '../types'
import { customers } from '../data/mock'
import { financialLabel, fmtDate, onuLabel, reasonLabel, signalAnalysis } from '../lib/diagnostics'
import { formatAlertDetectedAt, getAlertDetectedAt } from '../lib/alertTimestamps'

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
  const ponParts = c.ponPort.split('/')
  const ponKey = `${c.olt} · PON ${ponParts.slice(0, 2).join('/') || c.ponPort}`
  const ponCustomers = customers.filter((customer) =>
    customer.olt === c.olt && customer.ponPort.split('/').slice(0, 2).join('/') === ponParts.slice(0, 2).join('/'),
  )
  const ponAlerts: { level: 'critical' | 'warning'; title: string; detectedAt: string }[] = []

  if (c.onuStatus === 'los') {
    ponAlerts.push({ level: 'critical', title: `${c.name} está em LOS`, detectedAt: getAlertDetectedAt(`customer-los:${c.id}:${c.name}`) })
  } else if (c.onuStatus === 'dgasp') {
    ponAlerts.push({ level: 'warning', title: `${c.name} está em D-GASP`, detectedAt: getAlertDetectedAt(`customer-dgasp:${c.id}:${c.name}`) })
  }

  for (const status of ['los', 'dgasp'] as const) {
    const affected = ponCustomers.filter((customer) => customer.onuStatus === status)
    if (affected.length >= 2) {
      ponAlerts.push({
        level: affected.length === ponCustomers.length ? 'critical' : 'warning',
        title: `${affected.length} clientes da ${ponKey} estão em ${status === 'los' ? 'LOS' : 'D-GASP'}`
          + (affected.length >= 2 ? ' — possível problema concentrado na CTO/splitter ou fibra comum' : ''),
        detectedAt: getAlertDetectedAt(`pon-status:${ponKey}:${status}`),
      })
    }
  }

  const losInPon = ponCustomers.filter((customer) => customer.onuStatus === 'los')
  if (ponCustomers.length > 0 && losInPon.length === ponCustomers.length) {
    ponAlerts.push({ level: 'critical', title: `${ponKey} está com todos os clientes em LOS`, detectedAt: getAlertDetectedAt(`pon-los-all:${ponKey}`) })
  }
  const dgaspInPon = ponCustomers.filter((customer) => customer.onuStatus === 'dgasp')
  if (ponCustomers.length > 0 && dgaspInPon.length === ponCustomers.length) {
    ponAlerts.push({ level: 'critical', title: `${ponKey} está com todos os clientes em D-GASP`, detectedAt: getAlertDetectedAt(`pon-dgasp-all:${ponKey}`) })
  }
  const unavailableInPon = ponCustomers.filter((customer) => customer.onuStatus === 'los' || customer.onuStatus === 'dgasp')
  if (ponCustomers.length >= 2 && unavailableInPon.length === ponCustomers.length) {
    ponAlerts.push({ level: 'critical', title: `${ponKey} está com todos os clientes indisponíveis (LOS/D-GASP)`, detectedAt: getAlertDetectedAt(`pon-unavailable-all:${ponKey}`) })
  }

  const alteredInPon = ponCustomers.filter((customer) =>
    customer.onuStatus !== 'los' && signalAnalysis(customer.rxOnu, customer.rxOlt).altered,
  )
  if (alteredInPon.length >= 2) {
    ponAlerts.push({ level: 'warning', title: `${alteredInPon.length} clientes da ${ponKey} têm sinal alterado — possível perda no trecho ou splitter`, detectedAt: getAlertDetectedAt(`pon-altered:${ponKey}:${alteredInPon.length}`) })
  }

  const commentKey = `customer-comments:${c.id}`
  const [comments, setComments] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(commentKey) ?? '[]') } catch { return [] }
  })
  const [comment, setComment] = useState('')
  const [signalModalOpen, setSignalModalOpen] = useState(false)
  const [hoveredReading, setHoveredReading] = useState<number | null>(null)

  useEffect(() => { localStorage.setItem(commentKey, JSON.stringify(comments)) }, [commentKey, comments])
  useEffect(() => {
    if (!signalModalOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSignalModalOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [signalModalOpen])

  const addComment = () => {
    const text = comment.trim()
    if (!text) return
    setComments((items) => [...items, text])
    setComment('')
  }

  const now = new Date()
  const customerSeed = c.id.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0)
  const readings = noLight
    ? [{ at: 'Agora', rxOnu: c.rxOnu, rxOlt: c.rxOlt }]
    : Array.from({ length: 25 }, (_, index) => {
      const hoursAgo = 24 - index
      const timestamp = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000)
      const wave = Math.sin((index + customerSeed) * 0.72) * 0.65
      const secondaryWave = Math.cos((index + customerSeed) * 0.31) * 0.35
      const isCurrent = index === 24
      return {
        at: isCurrent
          ? timestamp.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
          : timestamp.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
        rxOnu: isCurrent ? c.rxOnu : Number((c.rxOnu + wave + secondaryWave).toFixed(1)),
        rxOlt: isCurrent ? c.rxOlt : Number((c.rxOlt + wave * 0.72 + secondaryWave * 0.55).toFixed(1)),
      }
    })
  const onuValues = readings.map((reading) => reading.rxOnu)
  const oltValues = readings.map((reading) => reading.rxOlt)
  const allValues = [...onuValues, ...oltValues]
  const min = Math.min(...allValues) - 1
  const max = Math.max(...allValues) + 1
  const range = max - min || 1
  const makePoints = (values: number[]) => values.map((value, index) => {
    const x = readings.length === 1 ? 150 : 10 + (index * 280) / (readings.length - 1)
    const y = 105 - ((value - min) / range) * 85
    return `${x},${y}`
  }).join(' ')
  const onuPoints = makePoints(onuValues)
  const oltPoints = makePoints(oltValues)
  const chartTimeIndexes = readings.length > 1
    ? Array.from(new Set([0, 6, 12, 18, 24].filter((index) => index < readings.length)))
    : [0]
  const variation = onuValues.length > 1 ? Math.max(...onuValues) - Math.min(...onuValues) : 0
  const signalSummary = noLight
    ? 'Sem leitura de sinal: o equipamento está em LOS.'
    : variation >= 3
      ? `O sinal está oscilando muito (${variation.toFixed(1)} dB entre leituras).`
      : variation >= 1.5
        ? `O sinal apresenta oscilações moderadas (${variation.toFixed(1)} dB).`
        : `O sinal está estável (variação de ${variation.toFixed(1)} dB).`

  return (
    <div className="stack">
      <button className="back-link" onClick={onBack}>‹ Voltar à lista</button>
      <div className="detail-heading">
        <div><h1>{c.name}</h1><p className="muted">Login PPPoE: {c.login}</p></div>
        <span className={`badge detail-status ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span>
      </div>

      {noLight && <div className="alert detail-alert" role="alert"><b>Sem sinal da ONU</b><span>Equipamento identificado como LOS. Verifique fibra, conector e energia.</span></div>}

      <div className="grid">
        {ponAlerts.length > 0 && (
          <Card title="Alertas deste cliente e da PON">
            <div className="customer-network-alerts">
              {ponAlerts.map((alert, index) => (
                <div className={`network-alert ${alert.level}`} key={`${alert.title}-${index}`}>
                  <b>{alert.title}</b>
                  <small className="alert-datetime">Detectado em {formatAlertDetectedAt(alert.detectedAt)}</small>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card title="Situação atual">
          <Row k="Equipamento" v={onuLabel[c.onuStatus]} />
          <Row k="Financeiro" v={financialLabel[c.financial]} />
          <Row k="PPPoE" v={c.pppoe.authenticated ? 'Autenticado' : 'Não autenticado'} />
        </Card>

        <Card title="Sinal óptico">
          {noLight ? <p className="muted">Sem leitura: ONU sem sinal (LOS).</p> : (
            <>
              <Row k="Sinal do cliente (Rx ONU)" v={`${c.rxOnu} dBm`} />
              <Row k="Rx OLT" v={`${c.rxOlt} dBm`} />
              <Row k="Diferença" v={`${sig.diff.toFixed(1)} dB`} />
              {sig.altered
                ? <div className="alert" role="alert"><b>Sinal alterado</b>{sig.reasons.map((r) => <div key={r}>{r}</div>)}</div>
                : <span className="badge ok">Sinal normal</span>}
            </>
          )}
        </Card>

        <Card title="Histórico do sinal do equipamento">
          {noLight ? <p className="muted">Gráfico indisponível enquanto o equipamento estiver sem sinal.</p> : (
            <>
              <button className="signal-chart signal-chart-button" type="button" onClick={() => setSignalModalOpen(true)} aria-label="Abrir histórico de sinal em tela ampliada">
                <svg viewBox="0 0 300 120" role="img" aria-label="Gráfico do sinal do equipamento">
                  <polyline points={onuPoints} fill="none" stroke="var(--ok)" strokeWidth="1.5" />
                  <polyline points={oltPoints} fill="none" stroke="var(--warn)" strokeWidth="1.5" />
                </svg>
                <div className="signal-legend"><span><i className="onu" />Rx ONU</span><span><i className="olt" />Rx OLT</span></div>
                <div className="signal-times">{chartTimeIndexes.map((index) => <span key={readings[index].at}>{readings[index].at}</span>)}</div>
                <small className="signal-expand-hint">Clique para ampliar e consultar os valores</small>
              </button>
              <div className="info-note">{signalSummary}</div>
            </>
          )}
        </Card>

        <Card title="Plano e rede">
          <Row k="Plano" v={c.plan} />
          <Row k="Bairro" v={c.neighborhood} />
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

        <Card title="Comentários do cliente">
          <div className="customer-comments">
            {comments.length === 0 ? <p className="muted">Nenhum comentário registrado.</p> : comments.map((text, index) => (
              <div className="customer-comment" key={`${index}-${text}`}>{text}</div>
            ))}
          </div>
          <textarea className="input comment-input" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Adicionar comentário..." />
          <button className="btn" type="button" onClick={addComment} disabled={!comment.trim()}>Salvar comentário</button>
        </Card>
      </div>
      {signalModalOpen && !noLight && (
        <div className="signal-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSignalModalOpen(false)
        }}>
          <section className="signal-modal" role="dialog" aria-modal="true" aria-labelledby="signal-modal-title">
            <div className="signal-modal-head">
              <div>
                <h2 id="signal-modal-title">Histórico de sinal</h2>
                <p>{c.name} · {c.login}</p>
              </div>
              <button type="button" className="signal-modal-close" onClick={() => setSignalModalOpen(false)} aria-label="Fechar histórico de sinal">×</button>
            </div>
            <div className="signal-modal-chart">
              <svg
                viewBox="0 0 300 120"
                role="img"
                aria-label="Histórico interativo do sinal da ONU e da OLT"
                onMouseMove={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect()
                  const svgX = ((event.clientX - bounds.left) / bounds.width) * 300
                  const points = readings.map((_, index) => readings.length === 1 ? 150 : 10 + (index * 280) / (readings.length - 1))
                  const nearest = points.reduce((best, point, index) => Math.abs(point - svgX) < Math.abs(points[best] - svgX) ? index : best, 0)
                  setHoveredReading(nearest)
                }}
                onMouseLeave={() => setHoveredReading(null)}
              >
                <polyline points={onuPoints} fill="none" stroke="var(--ok)" strokeWidth="2" />
                <polyline points={oltPoints} fill="none" stroke="var(--warn)" strokeWidth="2" />
                {readings.map((reading, index) => {
                  const x = readings.length === 1 ? 150 : 10 + (index * 280) / (readings.length - 1)
                  const onuY = 105 - ((reading.rxOnu - min) / range) * 85
                  const oltY = 105 - ((reading.rxOlt - min) / range) * 85
                  return (
                    <g key={reading.at}>
                      <circle cx={x} cy={onuY} r="2.5" fill="var(--ok)" />
                      <circle cx={x} cy={oltY} r="2.5" fill="var(--warn)" />
                    </g>
                  )
                })}
                {hoveredReading !== null && (() => {
                  const reading = readings[hoveredReading]
                  const x = readings.length === 1 ? 150 : 10 + (hoveredReading * 280) / (readings.length - 1)
                  const onuY = 105 - ((reading.rxOnu - min) / range) * 85
                  const oltY = 105 - ((reading.rxOlt - min) / range) * 85
                  const tooltipX = Math.max(4, Math.min(188, x - 56))
                  return (
                    <g>
                      <line x1={x} y1="8" x2={x} y2="105" stroke="var(--mid)" strokeDasharray="3 3" />
                      <circle cx={x} cy={onuY} r="4" fill="var(--paper)" stroke="var(--ok)" strokeWidth="2" />
                      <circle cx={x} cy={oltY} r="4" fill="var(--paper)" stroke="var(--warn)" strokeWidth="2" />
                      <rect x={tooltipX} y="8" width="108" height="49" rx="6" fill="var(--paper)" stroke="var(--hairline)" />
                      <text x={tooltipX + 6} y="20" fontSize="7" fill="var(--ink)">{reading.at} · ONU {reading.rxOnu} dBm</text>
                      <text x={tooltipX + 6} y="31" fontSize="7" fill="var(--ink)">OLT {reading.rxOlt} dBm</text>
                      <text x={tooltipX + 6} y="44" fontSize="6" fill="var(--mid)">Passe o mouse para navegar</text>
                    </g>
                  )
                })()}
              </svg>
              <div className="signal-modal-times">{chartTimeIndexes.map((index) => <span key={readings[index].at}>{readings[index].at}</span>)}</div>
            </div>
            <div className="signal-legend signal-modal-legend"><span><i className="onu" />Rx ONU</span><span><i className="olt" />Rx OLT</span></div>
          </section>
        </div>
      )}
    </div>
  )
}
