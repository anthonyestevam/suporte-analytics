import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { customers as seedCustomers } from '../data/mock'
import { countStatus, financialLabel, onuLabel, signalAnalysis } from '../lib/diagnostics'
import { slugify } from '../lib/slug'
import type { Customer } from '../types'

function liveSignal(customer: Customer) {
  if (customer.onuStatus === 'los') return customer
  const delta = (Math.random() - 0.5) * 0.8
  const rxOnu = Number((customer.rxOnu + delta).toFixed(1))
  return { ...customer, rxOnu }
}

export default function Home() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [liveCustomers, setLiveCustomers] = useState<Customer[]>(() => seedCustomers.map((customer) => ({ ...customer })))
  const [lastUpdate, setLastUpdate] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveCustomers((current) => current.map(liveSignal))
      setLastUpdate(new Date())
    }, 3000)
    return () => window.clearInterval(timer)
  }, [])

  const query = params.get('q') ?? ''
  const status = params.get('status') ?? 'all'
  const q = query.trim().toLowerCase()
  const filtered = useMemo(() => liveCustomers.filter((customer) => {
    const matchesQuery = customer.name.toLowerCase().includes(q) || customer.login.toLowerCase().includes(q)
    const matchesStatus = status === 'all' || customer.onuStatus === status
    return matchesQuery && matchesStatus
  }), [liveCustomers, q, status])
  const counts = countStatus(liveCustomers)
  const open = (name: string) => navigate(`/client/${slugify(name)}`)
  const onlineRate = liveCustomers.length ? Math.round((counts.online / liveCustomers.length) * 100) : 0

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">Operação em tempo real</p>
            <h1 className="text-3xl font-semibold tracking-tight">Visão geral da rede</h1>
            <p className="mt-1 text-sm text-[var(--mid)]">Monitore assinantes e condições da infraestrutura.</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-[var(--hairline)] bg-[var(--paper)] px-3 py-1.5 text-xs text-[var(--mid)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--ok)]" />
            Atualizado às {lastUpdate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumo da rede">
          {[
            { label: 'Assinantes', value: liveCustomers.length, detail: `${onlineRate}% operando`, accent: 'text-[var(--ink)]' },
            { label: 'Online', value: counts.online, detail: 'Equipamentos ativos', accent: 'text-[var(--ok)]' },
            { label: 'LOS', value: counts.los, detail: 'Perda de sinal', accent: 'text-[var(--ember)]' },
            { label: 'Dying Gasp', value: counts.dgasp, detail: 'Quedas de energia', accent: 'text-[var(--warn)]' },
          ].map((card) => (
            <article key={card.label} className="rounded-2xl border border-[var(--hairline)] bg-[var(--paper)] p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <span className="text-sm text-[var(--mid)]">{card.label}</span>
                <span className="h-2 w-2 rounded-full bg-current opacity-70" />
              </div>
              <strong className={`mt-3 block text-3xl ${card.accent}`}>{card.value}</strong>
              <span className="mt-1 block text-xs text-[var(--mid)]">{card.detail}</span>
            </article>
          ))}
        </section>

        <section className="mt-5 overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--paper)] shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[var(--hairline)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Assinantes</h2>
              <p className="text-xs text-[var(--mid)]">{filtered.length} resultados encontrados</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <input className="h-10 w-full rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] px-3 pr-9 text-sm outline-none focus:border-[var(--mid)] sm:w-72" type="search" placeholder="Pesquisar nome ou login" value={query}
                  aria-label="Pesquisar cliente" onChange={(e) => setParams({ q: e.target.value, status }, { replace: true })} />
                {query && <button className="absolute right-2 top-1/2 -translate-y-1/2 text-lg text-[var(--mid)]" type="button" onClick={() => setParams({ q: '', status }, { replace: true })} aria-label="Limpar pesquisa">×</button>}
              </div>
              <select className="h-10 rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] px-3 text-sm text-[var(--ink)] outline-none" value={status} onChange={(e) => setParams({ q, status: e.target.value }, { replace: true })} aria-label="Filtrar por situação">
                <option value="all">Todas as situações</option>
                <option value="online">Online</option>
                <option value="los">LOS</option>
                <option value="dgasp">Dying Gasp</option>
              </select>
            </div>
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-[var(--mid)]">
                  <th className="py-3 pl-7 pr-5 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Bairro</th>
                  <th className="px-4 py-3 font-medium">Plano</th>
                  <th className="px-4 py-3 font-medium">Equipamento</th>
                  <th className="px-4 py-3 font-medium">Financeiro</th>
                  <th className="px-4 py-3 font-medium">Sinal</th>
                  <th className="w-12 px-2 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => {
                  const altered = signalAnalysis(customer.rxOnu, customer.rxOlt).altered
                  return (
                    <tr key={customer.id} tabIndex={0} onClick={() => open(customer.name)} onKeyDown={(e) => e.key === 'Enter' && open(customer.name)} className="cursor-pointer border-t border-[var(--hairline)] transition hover:bg-[var(--alt)]">
                      <td className="pl-7 pr-5 py-4">
                        <button className="font-semibold text-[var(--ink)] hover:underline" onClick={(e) => { e.stopPropagation(); open(customer.name) }}>{customer.name}</button>
                        <div className="mt-0.5 text-xs text-[var(--mid)]">{customer.login}</div>
                      </td>
                      <td className="px-4 py-4">{customer.neighborhood}</td>
                      <td className="px-4 py-4">{customer.plan}</td>
                      <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${customer.onuStatus === 'online' ? 'bg-[var(--ok)]/10 text-[var(--ok)]' : customer.onuStatus === 'los' ? 'bg-[var(--ember)]/10 text-[var(--ember)]' : 'bg-[var(--warn)]/10 text-[var(--warn)]'}`}>{onuLabel[customer.onuStatus]}</span></td>
                      <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${customer.financial === 'ok' ? 'bg-[var(--ok)]/10 text-[var(--ok)]' : customer.financial === 'warning' ? 'bg-[var(--warn)]/10 text-[var(--warn)]' : 'bg-[var(--ember)]/10 text-[var(--ember)]'}`}>{financialLabel[customer.financial]}</span></td>
                      <td className="px-4 py-4 font-mono">{customer.onuStatus === 'los' ? <span className="text-[var(--mid)]">Sem sinal</span> : <span className={altered ? 'text-[var(--warn)]' : 'text-[var(--ok)]'}>{customer.rxOnu.toFixed(1)} dBm</span>}</td>
                      <td className="w-12 px-2 py-4 text-center">
                        <button className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--canvas)] p-0 text-[var(--ink)] leading-none" onClick={(e) => { e.stopPropagation(); open(customer.name) }} aria-label={`Abrir ${customer.name}`}>
                          <span className="-mt-px block text-lg leading-none">›</span>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[var(--hairline)] md:hidden">
            {filtered.map((customer) => (
              <button key={customer.id} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left" onClick={() => open(customer.name)}>
                <div className="min-w-0">
                  <b className="block truncate">{customer.name}</b>
                  <span className="text-xs text-[var(--mid)]">{customer.login} · {customer.plan}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{customer.onuStatus === 'los' ? 'Sem sinal' : `${customer.rxOnu.toFixed(1)} dBm`}</div>
                  <div className="text-xs text-[var(--mid)]">{onuLabel[customer.onuStatus]}</div>
                </div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && <div className="m-4 rounded-xl border border-dashed border-[var(--hairline)] py-10 text-center"><b>Nenhum cliente encontrado</b><p className="mt-1 text-sm text-[var(--mid)]">Ajuste a busca ou os filtros selecionados.</p></div>}
        </section>
      </div>
    </div>
  )
}
