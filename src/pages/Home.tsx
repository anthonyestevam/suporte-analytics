import { useNavigate, useSearchParams } from 'react-router-dom'
import { customers } from '../data/mock'
import { countStatus, financialLabel, onuLabel, signalAnalysis } from '../lib/diagnostics'
import { slugify } from '../lib/slug'
import StatusChart from '../components/StatusChart'

export default function Home() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? '' // a busca fica na URL: /?q=maria
  const status = params.get('status') ?? 'all'
  const q = query.trim().toLowerCase()
  const filtered = customers.filter((c) => {
    const matchesQuery = c.name.toLowerCase().includes(q) || c.login.toLowerCase().includes(q)
    const matchesStatus = status === 'all' || c.onuStatus === status
    return matchesQuery && matchesStatus
  })
  const counts = countStatus(customers)
  const open = (name: string) => navigate(`/client/${slugify(name)}`)

  return (
    <div className="stack">
      <div className="page-heading">
        <div><h1>Clientes</h1><p className="muted">Visão operacional da base de assinantes</p></div>
      </div>
      <section className="summary-grid" aria-label="Resumo da rede">
        <div className="summary-card"><span>Clientes</span><b>{customers.length}</b></div>
        <div className="summary-card ok"><span>Online</span><b>{counts.online}</b></div>
        <div className="summary-card danger"><span>LOS</span><b>{counts.los}</b></div>
        <div className="summary-card warning"><span>Dying Gasp</span><b>{counts.dgasp}</b></div>
      </section>
      <div className="home">
        <section className="card"><h3>Situação da rede</h3><StatusChart {...countStatus(customers)} /></section>
        <section className="card customers-card">
          <div className="filters">
            <div className="search-wrap">
              <input className="input" type="search" placeholder="Pesquisar nome ou login" value={query}
                aria-label="Pesquisar cliente" onChange={(e) => setParams({ q: e.target.value, status }, { replace: true })} />
              {query && <button className="clear-search" type="button" onClick={() => setParams({ q: '', status }, { replace: true })} aria-label="Limpar pesquisa">×</button>}
            </div>
            <select className="input filter-select" value={status} onChange={(e) => setParams({ q, status: e.target.value }, { replace: true })} aria-label="Filtrar por situação">
              <option value="all">Todas as situações</option>
              <option value="online">Online</option>
              <option value="los">LOS</option>
              <option value="dgasp">Dying Gasp</option>
            </select>
          </div>
          <div className="results-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}{query ? ` para "${query}"` : ''}</div>
          <div className="scroll">
            <table>
              <thead><tr><th>Cliente</th><th>Bairro</th><th>Plano</th><th>Equipamento</th><th>Financeiro</th><th>Sinal (dBm)</th><th><span className="sr-only">Abrir</span></th></tr></thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} tabIndex={0} onClick={() => open(c.name)} onKeyDown={(e) => e.key === 'Enter' && open(c.name)}>
                    <td><button className="customer-link" onClick={(e) => { e.stopPropagation(); open(c.name) }}>{c.name}</button><div className="muted">{c.login}</div></td>
                    <td>{c.neighborhood}</td>
                    <td>{c.plan}</td>
                    <td><span className={`badge ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span></td>
                    <td><span className={`badge ${c.financial}`}>{financialLabel[c.financial]}</span></td>
                    <td>{c.onuStatus === 'los' ? <span className="muted">Sem sinal</span> : <span className={signalAnalysis(c.rxOnu, c.rxOlt).altered ? 'badge blocked' : 'badge ok'}>{c.rxOnu} dBm</span>}</td>
                    <td><button className="row-action" onClick={(e) => { e.stopPropagation(); open(c.name) }} aria-label={`Abrir ${c.name}`}>›</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <div className="empty-state"><b>Nenhum cliente encontrado</b><p className="muted">Ajuste a busca ou os filtros selecionados.</p></div>}
          <div className="customer-mobile-list">
            {filtered.map((c) => (
              <button className="customer-mobile-card" key={c.id} onClick={() => open(c.name)}>
                <div><b>{c.name}</b><span className="muted">{c.login} · {c.plan}</span></div>
                <div className="mobile-badges"><span className={`badge ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span><span className={`badge ${c.financial}`}>{financialLabel[c.financial]}</span></div>
                <span className="row-action">›</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
