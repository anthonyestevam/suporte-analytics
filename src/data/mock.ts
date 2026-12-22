import type { Customer } from '../types'

// Dados fictícios. Troque por chamadas à sua API (IXC, MK-Auth, RADIUS, OLT...).
const neighborhoods = ['Centro', 'Ribamar', 'Maioba', 'São José', 'Fabril', 'Olho d’Água', 'Anjo da Guarda', 'Turu']
const base = (n: number, accessIp?: string) => ({
  id: String(n),
  neighborhood: neighborhoods[n - 1],
  signalHistory: [
    { at: '08:00', rxOnu: -21.2 - (n % 3) * 0.8, rxOlt: -22.8 - (n % 3) * 1.1 },
    { at: '10:00', rxOnu: -22.0 - (n % 2) * 1.2, rxOlt: -23.5 - (n % 2) * 1.4 },
    { at: '12:00', rxOnu: -20.8 + (n % 4) * 0.5, rxOlt: -22.2 + (n % 4) * 0.7 },
    { at: '14:00', rxOnu: -21.6 - (n % 3) * 0.7, rxOlt: -23.1 - (n % 3) * 0.9 },
    { at: '16:00', rxOnu: -22.4 + (n % 2) * 1.1, rxOlt: -24.0 + (n % 2) * 1.3 },
  ],
  equipmentUrl: accessIp ? `http://${accessIp}:8080` : '',
})
const ok = (ip: string) => ({ authenticated: true, ip, since: '2026-12-14T08:12:00' })
const off = { authenticated: false }

export const customers: Customer[] = [
  { ...base(1, '100.64.12.34'), name: 'Maria das Graças Silva', login: 'maria.gsilva', plan: '300 Mega', olt: 'OLT-Ribamar-01', ponPort: '1/1/3', ipPool: 'POOL-CGNAT-A', financial: 'ok', financialNote: 'Sem pendências', onuStatus: 'online', rxOnu: -21.4, rxOlt: -22.1, pppoe: ok('100.64.12.34'), disconnects: [{ at: '2026-12-14T08:11:00', reason: 'User-Request' }] },
  { ...base(2, '177.10.45.2'), name: 'João Pedro Almeida', login: 'joao.almeida', plan: '500 Mega', olt: 'OLT-Ribamar-01', ponPort: '1/1/5', ipPool: 'POOL-PUBLICO-B', financial: 'warning', financialNote: 'Fatura vencida há 6 dias; bloqueio em 2 dias', onuStatus: 'online', rxOnu: -24.8, rxOlt: -30.2, pppoe: ok('177.10.45.2'), disconnects: [{ at: '2026-12-15T19:40:00', reason: 'Lost-Carrier' }, { at: '2026-12-15T19:02:00', reason: 'Lost-Carrier' }, { at: '2026-12-13T10:00:00', reason: 'Admin-Reset' }] },
  { ...base(3), name: 'Carlos Eduardo Lima', login: 'carlos.lima', plan: '200 Mega', olt: 'OLT-Maioba-02', ponPort: '1/2/1', ipPool: 'POOL-CGNAT-A', financial: 'blocked', financialNote: 'Bloqueado por inadimplência (12 dias)', onuStatus: 'los', rxOnu: -40, rxOlt: -40, pppoe: off, disconnects: [{ at: '2026-12-16T02:15:00', reason: 'Lost-Carrier' }] },
  { ...base(4), name: 'Ana Beatriz Costa', login: 'ana.costa', plan: '600 Mega', olt: 'OLT-Maioba-02', ponPort: '1/2/4', ipPool: 'POOL-PUBLICO-B', financial: 'ok', financialNote: 'Sem pendências', onuStatus: 'dgasp', rxOnu: -23.0, rxOlt: -23.9, pppoe: off, disconnects: [{ at: '2026-12-16T07:50:00', reason: 'Lost-Carrier' }] },
  { ...base(5, '100.64.88.9'), name: 'Francisco Nascimento', login: 'fran.nasc', plan: '100 Mega', olt: 'OLT-Ribamar-01', ponPort: '1/1/8', ipPool: 'POOL-CGNAT-C', financial: 'ok', financialNote: 'Sem pendências', onuStatus: 'online', rxOnu: -27.1, rxOlt: -26.5, pppoe: ok('100.64.88.9'), disconnects: [] },
  { ...base(6, '100.64.90.77'), name: 'Luciana Ferreira', login: 'lu.ferreira', plan: '300 Mega', olt: 'OLT-Centro-03', ponPort: '1/3/2', ipPool: 'POOL-CGNAT-C', financial: 'warning', financialNote: 'Aviso de bloqueio enviado hoje', onuStatus: 'online', rxOnu: -19.5, rxOlt: -21.0, pppoe: ok('100.64.90.77'), disconnects: [{ at: '2026-12-12T21:30:00', reason: 'User-Request' }] },
  { ...base(7), name: 'Raimundo Sousa', login: 'raimundo.s', plan: '200 Mega', olt: 'OLT-Centro-03', ponPort: '1/3/6', ipPool: 'POOL-PUBLICO-B', financial: 'ok', financialNote: 'Sem pendências', onuStatus: 'los', rxOnu: -40, rxOlt: -40, pppoe: off, disconnects: [{ at: '2026-12-16T05:03:00', reason: 'Lost-Carrier' }, { at: '2026-12-16T04:20:00', reason: 'Lost-Carrier' }] },
  { ...base(8, '100.64.12.101'), name: 'Patrícia Moraes', login: 'pat.moraes', plan: '500 Mega', olt: 'OLT-Ribamar-01', ponPort: '1/1/2', ipPool: 'POOL-CGNAT-A', financial: 'ok', financialNote: 'Sem pendências', onuStatus: 'online', rxOnu: -22.3, rxOlt: -23.0, pppoe: ok('100.64.12.101'), disconnects: [{ at: '2026-12-10T13:00:00', reason: 'Admin-Reset' }] },
]
