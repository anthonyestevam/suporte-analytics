import type { Customer, DisconnectReason, Financial, OnuStatus } from '../types'

export const MAX_DIFF_DB = 5
export const MIN_RX_ONU = -26

/** Sinal alterado: diferença ONU x OLT >= 5 dB, ou Rx ONU em -26 dBm ou pior (-26, -27, -28...). */
export function signalAnalysis(rxOnu: number, rxOlt: number) {
  const diff = Math.abs(rxOnu - rxOlt)
  const reasons: string[] = []
  if (diff >= MAX_DIFF_DB) reasons.push(`Diferença de ${diff.toFixed(1)} dB entre ONU e OLT`)
  if (rxOnu <= MIN_RX_ONU) reasons.push(`Rx ONU (${rxOnu} dBm) em ${MIN_RX_ONU} dBm ou pior`)
  return { diff, altered: reasons.length > 0, reasons }
}

export const onuLabel: Record<OnuStatus, string> = {
  online: 'Ligada', offline: 'Desligada', los: 'LOS', dgasp: 'Dying Gasp',
}
export const financialLabel: Record<Financial, string> = {
  ok: 'Em dia', warning: 'Aviso de bloqueio', blocked: 'Bloqueado',
}
export const reasonLabel: Record<DisconnectReason, string> = {
  'User-Request': 'Solicitado pelo cliente (desligou ou reiniciou o equipamento)',
  'Lost-Carrier': 'Perda de portadora (problema físico, fibra ou energia)',
  'Admin-Reset': 'Reset administrativo (feito pela operação)',
}

export function countStatus(list: Customer[]) {
  return {
    online: list.filter((c) => c.onuStatus === 'online').length,
    los: list.filter((c) => c.onuStatus === 'los').length,
    dgasp: list.filter((c) => c.onuStatus === 'dgasp').length,
  }
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
