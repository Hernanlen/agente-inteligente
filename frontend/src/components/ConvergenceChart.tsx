import { useId, useMemo, useRef, useState } from 'react'

export interface ChartSerie {
  id: string
  nombre: string
  color: string
  dash?: string
  puntos: Array<{ x: number; y: number }>
  area?: boolean
}

interface ConvergenceChartProps {
  series: ChartSerie[]
  xMax: number
  selectedX?: number | null
  onSelect?: (x: number) => void
  height?: number
  yMin?: number
  yMax?: number
  yTicks?: number[]
}

const ANCHO = 760
const ALTO_BASE = 300
const PAD = { izquierda: 40, derecha: 16, arriba: 16, abajo: 34 }

export function ConvergenceChart({
  series,
  xMax,
  selectedX = null,
  onSelect,
  height = ALTO_BASE,
  yMin = 0,
  yMax = 100,
  yTicks,
}: ConvergenceChartProps) {
  const idBase = useId().replace(/:/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  const anchoPlot = ANCHO - PAD.izquierda - PAD.derecha
  const altoPlot = height - PAD.arriba - PAD.abajo

  const rangoY = Math.max(1, yMax - yMin)
  const xPos = (x: number) => PAD.izquierda + (x / Math.max(1, xMax)) * anchoPlot
  const yPos = (y: number) => PAD.arriba + ((yMax - y) / rangoY) * altoPlot

  const ticksX = useMemo(() => {
    const paso = Math.max(1, Math.ceil(xMax / 9))
    const ticks: number[] = []
    for (let x = 0; x <= xMax; x += paso) ticks.push(x)
    if (ticks[ticks.length - 1] !== xMax) ticks.push(xMax)
    return ticks
  }, [xMax])

  const ticksY = useMemo(() => {
    if (yTicks && yTicks.length > 0) return yTicks
    const paso = Math.max(1, Math.round(rangoY / 5))
    const ticks: number[] = []
    for (let y = yMin; y <= yMax; y += paso) ticks.push(y)
    if (ticks[ticks.length - 1] !== yMax) ticks.push(yMax)
    return ticks
  }, [yMin, yMax, rangoY, yTicks])

  const paths = useMemo(
    () =>
      series.map((serie) => {
        if (serie.puntos.length === 0) return { ...serie, d: '', area: '' }
        const d = serie.puntos
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(p.x).toFixed(2)},${yPos(p.y).toFixed(2)}`)
          .join(' ')
        const area = `${d} L${xPos(serie.puntos[serie.puntos.length - 1].x).toFixed(2)},${(
          PAD.arriba + altoPlot
        ).toFixed(2)} L${xPos(serie.puntos[0].x).toFixed(2)},${(PAD.arriba + altoPlot).toFixed(2)} Z`
        return { ...serie, d, area }
      }),
    [series, altoPlot, xMax],
  )

  const activo = hover ?? selectedX

  const puntoEn = (puntos: Array<{ x: number; y: number }>, x: number) => {
    let mejor = puntos[0]
    let distancia = Infinity
    for (const p of puntos) {
      const d = Math.abs(p.x - x)
      if (d < distancia) {
        distancia = d
        mejor = p
      }
    }
    return mejor
  }

  const mover = (evento: React.PointerEvent<SVGSVGElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = ((evento.clientX - rect.left) / rect.width) * ANCHO
    const x = Math.round(((px - PAD.izquierda) / anchoPlot) * xMax)
    setHover(Math.max(0, Math.min(xMax, x)))
  }

  if (series.length === 0) return null

  const pctTooltip = activo !== null ? Math.min(88, Math.max(12, (xPos(activo) / ANCHO) * 100)) : 50

  return (
    <div className="chart">
      <div className="chart__readout">
        {activo !== null ? (
          <span>
            Generación <strong>{activo}</strong>
          </span>
        ) : (
          <span className="muted">Pase el cursor o toque la gráfica para inspeccionar una generación.</span>
        )}
        {activo !== null ? (
          <span className="chart__readout-values">
            {series.map((serie) => {
              const punto = puntoEn(serie.puntos, activo)
              return (
                <span key={serie.id}>
                  <i style={{ background: serie.color }} />
                  {serie.nombre} <strong>{punto.y.toFixed(1)}</strong>
                </span>
              )
            })}
          </span>
        ) : null}
      </div>

      <div className="chart__wrap">
        <svg
          ref={ref}
          viewBox={`0 0 ${ANCHO} ${height}`}
          className="chart__svg"
          role="img"
          aria-label="Curva de convergencia de la aptitud por generación"
          onPointerMove={mover}
          onPointerLeave={() => setHover(null)}
          onClick={() => {
            if (hover !== null && onSelect) onSelect(hover)
          }}
        >
          <defs>
            {paths
              .filter((s) => s.area)
              .map((s) => (
                <linearGradient key={s.id} id={`grad-${idBase}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
          </defs>

          {ticksY.map((y) => (
            <g key={y}>
              <line
                x1={PAD.izquierda}
                x2={ANCHO - PAD.derecha}
                y1={yPos(y)}
                y2={yPos(y)}
                className={y === 0 ? 'chart__axis' : 'chart__grid'}
              />
              <text x={PAD.izquierda - 9} y={yPos(y) + 3.5} textAnchor="end" className="chart__tick">
                {y}
              </text>
            </g>
          ))}

          {ticksX.map((x) => (
            <g key={x}>
              <line
                x1={xPos(x)}
                x2={xPos(x)}
                y1={PAD.arriba}
                y2={PAD.arriba + altoPlot}
                className="chart__grid chart__grid--vertical"
              />
              <text
                x={xPos(x)}
                y={height - 12}
                textAnchor="middle"
                className="chart__tick chart__tick--x"
              >
                {x}
              </text>
            </g>
          ))}

          {paths
            .filter((s) => s.area && s.d)
            .map((s) => (
              <path key={`area-${s.id}`} d={s.area} fill={`url(#grad-${idBase}-${s.id})`} />
            ))}

          {paths.map((s) => (
            <path
              key={s.id}
              d={s.d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.area ? 2.6 : 1.8}
              strokeDasharray={s.dash}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {selectedX !== null ? (
            <line
              x1={xPos(selectedX)}
              x2={xPos(selectedX)}
              y1={PAD.arriba}
              y2={PAD.arriba + altoPlot}
              className="chart__selected"
            />
          ) : null}

          {activo !== null ? (
            <g>
              <line
                x1={xPos(activo)}
                x2={xPos(activo)}
                y1={PAD.arriba}
                y2={PAD.arriba + altoPlot}
                className="chart__hover"
              />
              {series.map((serie) => {
                const punto = puntoEn(serie.puntos, activo)
                return (
                  <circle
                    key={serie.id}
                    cx={xPos(punto.x)}
                    cy={yPos(punto.y)}
                    r={3.6}
                    fill={serie.color}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                )
              })}
            </g>
          ) : null}

          <text
            x={PAD.izquierda + anchoPlot / 2}
            y={height - 1}
            textAnchor="middle"
            className="chart__axis-label"
          >
            Generación
          </text>
          <text
            x={12}
            y={PAD.arriba + altoPlot / 2}
            textAnchor="middle"
            transform={`rotate(-90 12 ${PAD.arriba + altoPlot / 2})`}
            className="chart__axis-label"
          >
            Aptitud f(I)
          </text>
        </svg>

        {hover !== null ? (
          <div className="chart__tooltip" style={{ left: `${pctTooltip}%` }}>
            <strong>Generación {hover}</strong>
            {series.map((serie) => {
              const punto = puntoEn(serie.puntos, hover)
              return (
                <span key={serie.id}>
                  <i style={{ background: serie.color }} />
                  {serie.nombre}
                  <b>{punto.y.toFixed(1)}</b>
                </span>
              )
            })}
          </div>
        ) : null}
      </div>

      <div className="chart__legend">
        {series.map((serie) => (
          <span key={serie.id} className="chart__legend-item">
            <i
              style={{
                background: serie.dash ? 'transparent' : serie.color,
                borderColor: serie.color,
                borderStyle: serie.dash ? 'dashed' : 'solid',
              }}
            />
            {serie.nombre}
          </span>
        ))}
      </div>
    </div>
  )
}
