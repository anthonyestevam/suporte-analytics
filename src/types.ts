export type OnuStatus = 'online' | 'los' | 'dgasp' | 'offline'
export type Financial = 'ok' | 'warning' | 'blocked'
export type DisconnectReason = 'User-Request' | 'Lost-Carrier' | 'Admin-Reset'

export interface Disconnect { at: string; reason: DisconnectReason }

export interface Customer {
  id: string
  name: string
  login: string
  plan: string
  olt: string
  ponPort: string
  ipPool: string
  financial: Financial
  financialNote: string
  onuStatus: OnuStatus
  rxOnu: number // dBm
  rxOlt: number // dBm
  equipmentUrl: string
  pppoe: { authenticated: boolean; ip?: string; since?: string }
  disconnects: Disconnect[]
}
