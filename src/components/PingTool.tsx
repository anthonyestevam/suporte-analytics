import { useMemo, useState } from 'react'

type PingResult = {
  ip: string
  packets: number
  sent: number
  received: number
  lost: number
  lossPercent: number
  minMs: number | null
  avgMs: number | null
  maxMs: number | null
}

function ipFromUrl(equipmentUrl: string) {
  try {
    const hostname = new URL(equipmentUrl).hostname.replace(/^\[|\]$/g, '')
    const ipv4 = hostname.split('.')
    if (ipv4.length === 4 && ipv4.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255)) return hostname
    if (hostname.includes(':') && /^[0-9a-f:.]+$/i.test(hostname)) return hostname
    return ''
  } catch {
    return ''
  }
}

function latencyClassification(avgMs: number | null) {
  if (avgMs == null) return null
  if (avgMs <= 2) return { label: 'GOOD', className: 'good' }
  if (avgMs <= 4) return { label: 'MEDIUM', className: 'medium' }
  return { label: 'BAD', className: 'bad' }
}

export default function PingTool({ equipmentUrl }: { equipmentUrl: string }) {
  const ip = useMemo(() => ipFromUrl(equipmentUrl), [equipmentUrl])
  const [result, setResult] = useState<PingResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function runPing() {
    if (!ip) {
      setError('Não foi possível identificar um IP no endereço do equipamento.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const agentUrl = (import.meta.env.VITE_PING_AGENT_URL as string | undefined)?.replace(/\/$/, '') || 'http://127.0.0.1:17831'
      const token = (import.meta.env.VITE_PING_AGENT_TOKEN as string | undefined) || 'suporte-analytics-local'
      const response = await fetch(`${agentUrl}/ping`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ip })
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || `Agente respondeu com status ${response.status}`)
      setResult(body)
    } catch (caught) {
      setError(caught instanceof Error
        ? `Agente local indisponível ou inacessível. ${caught.message}`
        : 'Agente local indisponível ou inacessível.')
    } finally {
      setLoading(false)
    }
  }

  const classification = latencyClassification(result?.avgMs ?? null)
  const unreachable = result !== null && result.received === 0
  const lossAlert = result !== null && result.lossPercent > 0

  return (
    <section className="card ping-card">
      <div className="ping-heading">
        <div><h3>Teste PING (ICMP)</h3><p className="muted">20 pacotes · execução no computador do analista</p></div>
        <button className="btn" onClick={runPing} disabled={loading || !ip}>
          {loading ? 'Testando…' : 'Executar TESTE PING'}
        </button>
      </div>
      <div className="ping-ip"><span>IP extraído</span><b>{ip || 'não identificado'}</b></div>
      {error && <div className="ping-alert ping-error" role="alert"><b>Não foi possível executar</b><span>{error}</span></div>}
      {lossAlert && <div className="ping-alert" role="alert"><b>Alerta de perda de pacotes</b><span>{result.lossPercent}% dos pacotes não foram recebidos.</span></div>}
      {result && (
        <div className="ping-results">
          <div className="ping-status-row">
            <span className={`ping-status ${unreachable ? 'bad' : 'ok'}`}>{unreachable ? 'Destino inacessível ou OFFLINE' : 'Acessível'}</span>
            {classification && <span className={`ping-status ${classification.className}`}>Latência {classification.label}</span>}
          </div>
          <div className="ping-metrics">
            <div><span>Enviados</span><b>{result.sent}</b></div>
            <div><span>Recebidos</span><b>{result.received}</b></div>
            <div><span>Perdidos</span><b>{result.lost}</b></div>
            <div><span>Perda</span><b>{result.lossPercent}%</b></div>
            <div><span>Mínima</span><b>{result.minMs == null ? '—' : `${result.minMs} ms`}</b></div>
            <div><span>Média</span><b>{result.avgMs == null ? '—' : `${result.avgMs} ms`}</b></div>
            <div><span>Máxima</span><b>{result.maxMs == null ? '—' : `${result.maxMs} ms`}</b></div>
          </div>
          <div className="ping-explanation">
            <b>Explicação técnica</b>
            <p>{unreachable
              ? 'Nenhuma resposta ICMP foi recebida. Isso pode indicar equipamento desligado, rota indisponível, bloqueio de ICMP/firewall ou endereço incorreto; o resultado não determina isoladamente a causa.'
              : lossAlert
                ? 'Houve perda de respostas ICMP. Isso pode indicar congestionamento, instabilidade de enlace, roteamento ou filtro; a perda não permite classificar a causa sozinha.'
                : 'Todos os pacotes enviados receberam resposta. A classificação usa a latência média: 0–2 ms GOOD, 3–4 ms MEDIUM e acima de 5 ms BAD.'}</p>
          </div>
        </div>
      )}
      <p className="ping-note">O navegador não executa ICMP. Esta ferramenta depende do agente local seguro em 127.0.0.1 e mostra somente resultados reais do sistema.</p>
    </section>
  )
}
