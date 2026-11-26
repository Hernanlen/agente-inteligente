interface GaugeProps {
  valor: number
  etiqueta?: string
  tamano?: number
  tono?: 'claro' | 'oscuro'
}

function colorDe(valor: number, tono: 'claro' | 'oscuro'): string {
  if (tono === 'oscuro') {
    if (valor >= 90) return '#e9b949'
    if (valor >= 75) return '#4fd1b5'
    if (valor >= 60) return '#f0a35e'
    return '#f0796b'
  }
  if (valor >= 90) return '#b07a12'
  if (valor >= 75) return '#0b6b5b'
  if (valor >= 60) return '#b56a1e'
  return '#c2452d'
}

export function Gauge({ valor, etiqueta = 'Idoneidad', tamano = 132, tono = 'claro' }: GaugeProps) {
  const radio = 46
  const circunferencia = 2 * Math.PI * radio
  const progreso = Math.max(0, Math.min(100, valor)) / 100
  const color = colorDe(valor, tono)
  const track = tono === 'oscuro' ? 'rgba(255,255,255,0.14)' : '#e6e9e2'
  const texto = tono === 'oscuro' ? '#ffffff' : '#10201d'
  const muted = tono === 'oscuro' ? 'rgba(255,255,255,0.62)' : '#66736e'

  return (
    <div className="gauge" style={{ width: tamano }} role="img" aria-label={`${etiqueta}: ${valor} de 100`}>
      <svg viewBox="0 0 120 120" width={tamano} height={tamano}>
        <circle cx="60" cy="60" r={radio} fill="none" stroke={track} strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={radio}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circunferencia * progreso} ${circunferencia}`}
          transform="rotate(-90 60 60)"
          className="gauge__progress"
        />
        <text
          x="60"
          y="58"
          textAnchor="middle"
          fontSize="27"
          fontWeight="750"
          fill={texto}
          fontFamily="inherit"
        >
          {valor.toFixed(1)}
        </text>
        <text x="60" y="74" textAnchor="middle" fontSize="8.5" fill={muted} letterSpacing="1.2">
          / 100
        </text>
      </svg>
      <span className="gauge__label" style={{ color: muted }}>
        {etiqueta}
      </span>
    </div>
  )
}
