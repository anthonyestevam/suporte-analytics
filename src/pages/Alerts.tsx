import { useState } from 'react'
import { customers } from '../data/mock'
import { signalAnalysis } from '../lib/diagnostics'
import { formatAlertDetectedAt, getAlertDetectedAt } from '../lib/alertTimestamps'
import type { Customer } from '../types'

type NetworkAlert = {
  level: 'critical' | 'warning' | 'info'
  title: string
  detail: string
  detectedAt: string
}

const ponKey = (customer: Customer) => {
  const parts = customer.ponPort.split('/')
  return `${customer.olt} · PON ${parts.slice(0, 2).join('/') || customer.ponPort}`
}

const statusLabel = (status: 'los' | 'dgasp') => status === 'los' ? 'LOS' : 'D-GASP'

export default function Alerts() {
  const [external, setExternal] = useState(() => {
    const stored = localStorage.getItem('external-situation') ?? ''
    try {
      const parsed = JSON.parse(stored)
      return typeof parsed === 'object' && parsed ? parsed.text ?? '' : typeof parsed === 'string' ? parsed : stored
    } catch {
      return stored
    }
  })
  const [externalSavedAt, setExternalSavedAt] = useState(() => {
    const stored = localStorage.getItem('external-situation') ?? ''
    try {
      const parsed = JSON.parse(stored)
      return typeof parsed === 'object' && parsed?.at ? parsed.at : ''
    } catch {
      return ''
    }
  })
  const [saved, setSaved] = useState(false)

  const networkAlerts: NetworkAlert[] = []
  const losCustomers = customers.filter((customer) => customer.onuStatus === 'los')
  const dgaspCustomers = customers.filter((customer) => customer.onuStatus === 'dgasp')

  for (const customer of losCustomers) {
    networkAlerts.push({
      level: 'critical',
      title: `${customer.name} está em LOS`,
      detail: `${ponKey(customer)} · Verifique fibra, conector, energia da ONU e sinal óptico.`,
      detectedAt: getAlertDetectedAt(`customer-los:${customer.id}:${customer.name}`),
    })
  }
  for (const customer of dgaspCustomers) {
    networkAlerts.push({
      level: 'warning',
      title: `${customer.name} está em D-GASP`,
      detail: `${ponKey(customer)} · Possível falta de energia na ONU ou desligamento do equipamento.`,
      detectedAt: getAlertDetectedAt(`customer-dgasp:${customer.id}:${customer.name}`),
    })
  }

  const ponGroups = customers.reduce<Record<string, Customer[]>>((groups, customer) => {
    const key = ponKey(customer)
    groups[key] = [...(groups[key] ?? []), customer]
    return groups
  }, {})

  for (const [pon, ponCustomers] of Object.entries(ponGroups)) {
    const losInPon = ponCustomers.filter((customer) => customer.onuStatus === 'los')
    const dgaspInPon = ponCustomers.filter((customer) => customer.onuStatus === 'dgasp')
    const unavailableInPon = ponCustomers.filter((customer) => customer.onuStatus === 'los' || customer.onuStatus === 'dgasp')
    if (losInPon.length > 0 && losInPon.length === ponCustomers.length) {
      networkAlerts.push({
        level: 'critical',
        title: `${pon} está com todos os clientes em LOS`,
        detail: 'Possível indisponibilidade da PON, rompimento de fibra, conector ou problema em equipamento da concentração.',
        detectedAt: getAlertDetectedAt(`pon-los-all:${pon}`),
      })
    } else if (dgaspInPon.length > 0 && dgaspInPon.length === ponCustomers.length) {
      networkAlerts.push({
        level: 'critical',
        title: `${pon} está com todos os clientes em D-GASP`,
        detail: 'Indica possível queda de energia geral ou interrupção no mesmo trecho. Verifique alimentação e rede de alimentação/energia da região.',
        detectedAt: getAlertDetectedAt(`pon-dgasp-all:${pon}`),
      })
    } else if (ponCustomers.length >= 2 && unavailableInPon.length === ponCustomers.length) {
      networkAlerts.push({
        level: 'critical',
        title: `${pon} está com todos os clientes indisponíveis (LOS/D-GASP)`,
        detail: 'A concentração de estados em uma PON pode indicar interrupção de fibra, alimentação ou falha de equipamento no trecho comum.',
        detectedAt: getAlertDetectedAt(`pon-unavailable-all:${pon}`),
      })
    } else {
      for (const status of ['los', 'dgasp'] as const) {
        const affected = ponCustomers.filter((customer) => customer.onuStatus === status)
        if (affected.length >= 2) {
          networkAlerts.push({
            level: affected.length === ponCustomers.length ? 'critical' : 'warning',
            title: `${affected.length} clientes da ${pon} estão em ${statusLabel(status)}`,
            detail: affected.map((customer) => customer.name).join(', ') +
              '. Situação concentrada pode indicar problema em CTO/splitter, fibra comum ou alimentação do trecho.',
            detectedAt: getAlertDetectedAt(`pon-status:${pon}:${status}`),
          })
        }
      }
    }

    const altered = ponCustomers.filter((customer) =>
      customer.onuStatus !== 'los' && signalAnalysis(customer.rxOnu, customer.rxOlt).altered,
    )
    if (altered.length >= 2) {
      networkAlerts.push({
        level: 'warning',
        title: `Sinal alterado em ${altered.length} clientes da ${pon}`,
        detail: 'Oscilações ou níveis ópticos fora do padrão em vários clientes podem indicar perda no trecho, CTO ou splitter.',
        detectedAt: getAlertDetectedAt(`pon-altered:${pon}:${altered.length}`),
      })
    }
  }

  const sortedAlerts = networkAlerts.sort((a, b) =>
    ({ critical: 0, warning: 1, info: 2 }[a.level] - { critical: 0, warning: 1, info: 2 }[b.level]),
  )

  const saveExternal = () => {
    const at = new Date().toISOString()
    localStorage.setItem('external-situation', JSON.stringify({ text: external, at }))
    setExternalSavedAt(at)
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
          {sortedAlerts.length === 0 ? (
            <div className="network-alert info"><b>Nenhum alerta crítico no momento</b><span>Não há LOS, D-GASP ou concentração de sinal alterado identificada.</span></div>
          ) : sortedAlerts.map((alert, index) => (
            <div className={`network-alert ${alert.level}`} key={`${alert.title}-${index}`}>
              <b>{alert.title}</b>
              <span>{alert.detail}</span>
              <small className="alert-datetime">Detectado em {formatAlertDetectedAt(alert.detectedAt)}</small>
            </div>
          ))}
        </section>
        <section className="card">
          <h3>Possível situação externa</h3>
          <label className="external-label">
            Descreva uma ocorrência externa (chuva forte, rompimento, obra, queda de energia...)
            <textarea className="input comment-input" value={external} onChange={(e) => { setExternal(e.target.value); setSaved(false) }} />
          </label>
          <button className="btn" type="button" onClick={saveExternal} disabled={!external.trim()}>Salvar situação</button>
          {(saved || externalSavedAt) && <span className="badge ok">Situação externa salva em {externalSavedAt ? new Date(externalSavedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''}</span>}
        </section>
      </div>
    </div>
  )
}
