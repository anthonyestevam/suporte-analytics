interface Props { online: number; los: number; dgasp: number }

const SEGMENTS = [
  { key: 'online', label: 'Online', color: 'var(--ok)' },
  { key: 'los', label: 'LOS', color: 'var(--ember)' },
  { key: 'dgasp', label: 'Dying Gasp', color: 'var(--warn)' },
] as const

export default function StatusChart(props: Props) {
  const total = props.online + props.los + props.dgasp
  const chartTotal = total || 1
  const countLabel = total === 1 ? 'cliente' : 'clientes'
  const r = 42
  const C = 2 * Math.PI * r
  let offset = 0
  return (
    <div className="chart">
      <svg viewBox="0 0 120 120" role="img" aria-label="Clientes online, LOS e Dying Gasp">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--hairline)" strokeWidth="14" />
        {SEGMENTS.map((s) => {
          const len = (props[s.key] / chartTotal) * C
          const el = (
            <circle key={s.key} cx="60" cy="60" r={r} fill="none" stroke={s.color} strokeWidth="14"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
          )
          offset += len
          return el
        })}
        <text x="60" y="58" textAnchor="middle" className="chart-n">{total}</text>
        <text x="60" y="73" textAnchor="middle" className="chart-l">{countLabel}</text>
      </svg>
      <ul className="legend">
        {SEGMENTS.map((s) => (
          <li key={s.key}><i style={{ background: s.color }} />{s.label}<b>{props[s.key]}</b></li>
        ))}
      </ul>
    </div>
  )
}
