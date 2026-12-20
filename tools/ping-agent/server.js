'use strict'

const http = require('http')
const { spawn } = require('child_process')

const HOST = '127.0.0.1'
const PORT = Number(process.env.PING_AGENT_PORT || 17831)
const TOKEN = process.env.PING_AGENT_TOKEN || 'suporte-analytics-local'
const PACKETS = 20
const ALLOWED_ORIGINS = (process.env.PING_AGENT_ALLOWED_ORIGINS || 'https://suporte-analytics.vercel.app')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

function isLocalOrigin(origin) {
  if (!origin) return false
  if (ALLOWED_ORIGINS.includes(origin)) return true
  try {
    const url = new URL(origin)
    return (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]')
      && (url.protocol === 'http:' || url.protocol === 'https:')
  } catch {
    return false
  }
}

function validIp(value) {
  if (typeof value !== 'string') return false
  if (value.includes(':')) {
    return /^[0-9a-f:.]+$/i.test(value)
  }
  const parts = value.split('.')
  return parts.length === 4 && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255)
}

function numberAt(text, re) {
  const match = text.match(re)
  return match ? Number(match[1].replace(',', '.')) : null
}

function parseWindows(text) {
  let sent = numberAt(text, /(?:Pacotes|Packets):\s*(?:Enviados|Sent)\s*=\s*(\d+)/i)
  let received = numberAt(text, /(?:Recebidos|Received)\s*=\s*(\d+)/i)
  let lost = numberAt(text, /(?:Perdidos|Lost)\s*=\s*(\d+)/i)
  if (sent === null) sent = numberAt(text, /(?:Enviados|Sent)\s*=\s*(\d+)/i)
  if (received === null) received = numberAt(text, /(?:Recebidos|Received)\s*=\s*(\d+)/i)
  if (lost === null) lost = numberAt(text, /(?:Perdidos|Lost)\s*=\s*(\d+)/i)

  const lossMatch = text.match(/\((\d+(?:[.,]\d+)?)%\s*(?:de perda|loss)\)/i)
  let lossPercent = lossMatch ? Number(lossMatch[1].replace(',', '.')) : null
  if (sent != null && received != null && lost == null) lost = sent - received
  if (sent != null && lossPercent == null && lost != null) lossPercent = sent ? (lost / sent) * 100 : 0

  const stats = text.match(/(?:Mínimo|Minimum)\s*=\s*(\d+(?:[.,]\d+)?)ms,\s*(?:Máximo|Maximum)\s*=\s*(\d+(?:[.,]\d+)?)ms,\s*(?:Média|Average)\s*=\s*(\d+(?:[.,]\d+)?)ms/i)
  return {
    sent, received, lost, lossPercent,
    minMs: stats ? Number(stats[1].replace(',', '.')) : null,
    maxMs: stats ? Number(stats[2].replace(',', '.')) : null,
    avgMs: stats ? Number(stats[3].replace(',', '.')) : null
  }
}

function parseUnix(text) {
  const packet = text.match(/(\d+)\s+packets transmitted,\s+(\d+)(?:\s+packets)? received,[^\n]*?([\d.]+)% packet loss/i)
    || text.match(/(\d+)\s+packets transmitted,\s+(\d+)\s+received,\s+\+.*,\s+([\d.]+)% packet loss/i)
  const rtt = text.match(/(?:rtt|round-trip)[^=]*=\s*([\d.]+)\/([\d.]+)\/([\d.]+)(?:\/([\d.]+))?\s*ms/i)
  return {
    sent: packet ? Number(packet[1]) : null,
    received: packet ? Number(packet[2]) : null,
    lost: packet ? Number(packet[1]) - Number(packet[2]) : null,
    lossPercent: packet ? Number(packet[3]) : null,
    minMs: rtt ? Number(rtt[1]) : null,
    avgMs: rtt ? Number(rtt[2]) : null,
    maxMs: rtt ? Number(rtt[3]) : null
  }
}

function runPing(ip) {
  return new Promise((resolve, reject) => {
    const args = process.platform === 'win32'
      ? ['-n', String(PACKETS), '-w', '1000', ip]
      : ['-c', String(PACKETS), '-W', '1', ip]
    const child = spawn('ping', args, { windowsHide: true })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('error', reject)
    child.on('close', (code) => resolve({ code, stdout, stderr }))
  })
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin
  if (origin && isLocalOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')

  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`)
  if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true, packets: PACKETS })
  if (req.method !== 'POST' || url.pathname !== '/ping') return sendJson(res, 404, { error: 'Endpoint não encontrado' })

  const auth = req.headers.authorization || ''
  if (auth !== `Bearer ${TOKEN}`) return sendJson(res, 401, { error: 'Token local inválido' })

  let body = ''
  req.setEncoding('utf8')
  req.on('data', (chunk) => { body += chunk; if (body.length > 4096) req.destroy() })
  req.on('end', async () => {
    try {
      const parsed = JSON.parse(body || '{}')
      if (!validIp(parsed.ip)) return sendJson(res, 400, { error: 'IP inválido' })
      const result = await runPing(parsed.ip)
      const text = `${result.stdout}\n${result.stderr}`
      const stats = process.platform === 'win32' ? parseWindows(text) : parseUnix(text)
      if (stats.sent == null || stats.received == null) {
        return sendJson(res, 502, { error: 'O resultado do sistema operacional não pôde ser interpretado', raw: text.trim() })
      }
      sendJson(res, 200, {
        ip: parsed.ip,
        packets: PACKETS,
        sent: stats.sent,
        received: stats.received,
        lost: stats.lost,
        lossPercent: stats.lossPercent,
        minMs: stats.minMs,
        avgMs: stats.avgMs,
        maxMs: stats.maxMs
      })
    } catch (error) {
      sendJson(res, 500, { error: error.message || 'Falha ao executar ping' })
    }
  })
})

server.listen(PORT, HOST, () => {
  console.log(`Agente PING local em http://${HOST}:${PORT} (somente loopback)`)
})
