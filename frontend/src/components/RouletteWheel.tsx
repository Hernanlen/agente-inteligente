import { useState } from 'react'
import type { Individuo } from '../lib/types'

interface RouletteWheelProps {
  poblacion: Individuo[]
  seleccionado?: string | null
  onSelect?: (cromosoma: string) => void
}

const PALETA = [
  '#0b6b5b',
  '#2f6f8f',
  '#8a6d3b',
  '#7a4b8c',
  '#b05a3a',
  '#4a7c59',
  '#3d6b8f',
  '#8f5d3d',
  '#5d7a3d',
  '#8f3d6b',
]

function arco(
  cx: number,
  cy: number,
  rExterno: number,
  rInterno: number,
  inicio: number,
  fin: number,
): string {
  const polar = (r: number, angulo: number) => [
    cx + r * Math.cos(angulo),
    cy + r * Math.sin(angulo),
  ]
  const grande = fin - inicio > Math.PI ? 1 : 0
  const [x1, y1] = polar(rExterno, inicio)
  const [x2, y2] = polar(rExterno, fin)
  const [x3, y3] = polar(rInterno, fin)
  const [x4, y4] = polar(rInterno, inicio)
  return [
    `M${x1.toFixed(2)},${y1.toFixed(2)}`,
    `A${rExterno},${rExterno} 0 ${grande} 1 ${x2.toFixed(2)},${y2.toFixed(2)}`,
    `L${x3.toFixed(2)},${y3.toFixed(2)}`,
    `A${rInterno},${rInterno} 0 ${grande} 0 ${x4.toFixed(2)},${y4.toFixed(2)}`,
    'Z',
  ].join(' ')
}

export function RouletteWheel({ poblacion, seleccionado, onSelect }: RouletteWheelProps) {
  const [hover, setHover] = useState<number | null>(null)
  const ordenada = [...poblacion].sort((a, b) => b.fitness - a.fitness)
  const total = ordenada.reduce((acc, ind) => acc + ind.ruleta, 0) || 1
  let angulo = -Math.PI / 2

  const activo = hover !== null ? ordenada[hover] : null
  const indiceActivo = hover ?? ordenada.findIndex((ind) => ind.cromosoma === seleccionado)

  return (
    <div className="wheel">
      <svg viewBox="0 0 120 120" className="wheel__svg" role="img" aria-label="Distribución de la Rueda de la Ruleta">
        {ordenada.map((ind, i) => {
          const proporcion = ind.ruleta / total
          const inicio = angulo
          const fin = angulo + proporcion * Math.PI * 2 - 0.0008
          angulo += proporcion * Math.PI * 2
          const esMejor = i === 0
          const color = esMejor ? '#e0a020' : PALETA[i % PALETA.length]
          const activoSlice = indiceActivo === i
          return (
            <path
              key={ind.cromosoma + i}
              d={arco(60, 60, activoSlice ? 53 : 51, 34, inicio, Math.max(inicio + 0.001, fin))}
              fill={color}
              opacity={hover !== null && !activoSlice ? 0.42 : 1}
              stroke="#ffffff"
              strokeWidth={activoSlice ? 1.6 : 0.8}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onSelect?.(ind.cromosoma)}
              className="wheel__slice"
            >
              <title>
                #{i + 1} · {ind.cromosoma} · f(I)={ind.fitness} · {ind.ruleta.toFixed(1)}%
              </title>
            </path>
          )
        })}
        <circle cx="60" cy="60" r="30" fill="#ffffff" />
        {activo ? (
          <>
            <text x="60" y="54" textAnchor="middle" className="wheel__center-label">
              #{indiceActivo + 1} · f(I)
            </text>
            <text x="60" y="66" textAnchor="middle" className="wheel__center-value">
              {activo.fitness.toFixed(1)}
            </text>
            <text x="60" y="76" textAnchor="middle" className="wheel__center-sub">
              {activo.ruleta.toFixed(1)}% ruleta
            </text>
          </>
        ) : (
          <>
            <text x="60" y="55" textAnchor="middle" className="wheel__center-label">
              RULETA
            </text>
            <text x="60" y="67" textAnchor="middle" className="wheel__center-value">
              {ordenada.length}
            </text>
            <text x="60" y="77" textAnchor="middle" className="wheel__center-sub">
              individuos
            </text>
          </>
        )}
      </svg>

      <div className="wheel__legend">
        {ordenada.slice(0, 5).map((ind, i) => (
          <button
            key={ind.cromosoma + i}
            type="button"
            className={`wheel__legend-row ${seleccionado === ind.cromosoma ? 'is-active' : ''}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onSelect?.(ind.cromosoma)}
          >
            <span className="wheel__dot" style={{ background: i === 0 ? '#e0a020' : PALETA[i % PALETA.length] }} />
            <span className="wheel__rank">#{i + 1}</span>
            <span className="wheel__pct">{ind.ruleta.toFixed(1)}%</span>
          </button>
        ))}
        {ordenada.length > 5 ? (
          <span className="wheel__more">+ {ordenada.length - 5} individuos</span>
        ) : null}
      </div>
    </div>
  )
}
