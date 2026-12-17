import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CustomerDetail from '../components/CustomerDetail'
import { findBySlug } from '../lib/slug'

export default function ClientPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const customer = findBySlug(slug)

  useEffect(() => {
    document.title = customer ? `${customer.name} · Suporte Analytics` : 'Suporte Analytics'
  }, [customer])

  if (!customer) {
    return (
      <div className="stack">
        <h1>Cliente não encontrado</h1>
        <p className="muted">Nenhum cliente corresponde ao endereço "{slug}". Volte à lista e pesquise pelo nome.</p>
        <Link className="btn" to="/">Voltar à lista</Link>
      </div>
    )
  }
  return <CustomerDetail c={customer} onBack={() => navigate('/')} />
}
