import { useNavigate, useSearchParams } from 'react-router-dom'
import { customers } from '../data/mock'
import { countStatus, financialLabel, onuLabel, signalAnalysis } from '../lib/diagnostics'
import { slugify } from '../lib/slug'
import StatusChart from '../components/StatusChart'

export default function Home() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? '' // a busca fica na URL: /?q=maria
  const q = query.trim().toLowerCase()
  const filtered = customers.filter((c) => c.name.toLowerCase().includes(q) || c.login.toLowerCase().includes(q))
  const open = (name: string) => navigate(`/client/${slugify(name)}`)

  return (
    <div className="stack">
      <h1>Clientes</h1>
      <div className="home">
        <section className="card"><h3>Situação da rede</h3><StatusChart {...countStatus(customers)} /></section>
        <section className="card">
          <input className="input" type="search" placeholder="Pesquisar pelo nome ou login do cliente" value={query}
            aria-label="Pesquisar cliente" onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
          <div className="scroll">
            <table>
              <thead><tr><th>Cliente</th><th>Plano</th><th>Equipamento</th><th>Financeiro</th><th>Sinal</th></tr></thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} tabIndex={0} onClick={() => open(c.name)} onKeyDown={(e) => e.key === 'Enter' && open(c.name)}>
                    <td><b>{c.name}</b><div className="muted">{c.login}</div></td>
                    <td>{c.plan}</td>
                    <td><span className={`badge ${c.onuStatus}`}>{onuLabel[c.onuStatus]}</span></td>
                    <td><span className={`badge ${c.financial}`}>{financialLabel[c.financial]}</span></td>
                    <td>{c.onuStatus !== 'los' && signalAnalysis(c.rxOnu, c.rxOlt).altered ? <span className="badge blocked">Alterado</span> : <span className="muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="muted pad">Nenhum cliente encontrado. Verifique o nome digitado.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
