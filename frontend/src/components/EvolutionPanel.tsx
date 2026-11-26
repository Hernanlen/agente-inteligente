import { useMemo } from 'react'
import type { ConfigGA, Resultado } from '../lib/types'
import { ConvergenceChart, type ChartSerie } from './ConvergenceChart'
import { HyperParams } from './HyperParams'
import { Icon } from './Icon'

interface EvolutionPanelProps {
  resultado: Resultado
  generacion: number
  onGeneracion: (indice: number) => void
  reproduciendo: boolean
  onPlay: () => void
  config: ConfigGA
  onConfigChange: (config: ConfigGA) => void
  onRerun: () => void
  cargando: boolean
}

export function EvolutionPanel({
  resultado,
  generacion,
  onGeneracion,
  reproduciendo,
  onPlay,
  config,
  onConfigChange,
  onRerun,
  cargando,
}: EvolutionPanelProps) {
  const historial = resultado.historial
  const actual = historial[Math.min(generacion, historial.length - 1)]
  const ultima = historial[historial.length - 1]
  const primera = historial[0]

  const series: ChartSerie[] = useMemo(
    () => [
      {
        id: 'max',
        nombre: 'Máximo',
        color: '#0b6b5b',
        puntos: historial.map((h) => ({ x: h.generacion, y: h.max })),
        area: true,
      },
      {
        id: 'prom',
        nombre: 'Promedio',
        color: '#2f6f8f',
        dash: '6 4',
        puntos: historial.map((h) => ({ x: h.generacion, y: h.promedio })),
      },
      {
        id: 'min',
        nombre: 'Mínimo',
        color: '#c2452d',
        dash: '2 4',
        puntos: historial.map((h) => ({ x: h.generacion, y: h.min })),
      },
    ],
    [historial],
  )

  const mejora = ultima.max - primera.max
  const operacion = actual.operacion

  return (
    <section className="evolution">
      <div className="card evolution__chart-card">
        <div className="evolution__head">
          <div>
            <span className="card__eyebrow">
              <Icon name="chart" size={14} /> Convergencia de la población
            </span>
            <h2>Evolución de la aptitud f(I)</h2>
            <p>
              Máximo, promedio y mínimo por generación. La banda sombreada muestra la brecha entre
              el mejor y el peor individuo.
            </p>
          </div>
          <div className="evolution__kpis">
            <div>
              <span>Mejora</span>
              <strong className={mejora >= 0 ? 'is-up' : 'is-down'}>
                {mejora >= 0 ? '+' : ''}
                {mejora.toFixed(1)}
              </strong>
            </div>
            <div>
              <span>Diversidad final</span>
              <strong>{ultima.diversidad}</strong>
            </div>
            <div>
              <span>Evaluaciones</span>
              <strong>{resultado.evaluaciones}</strong>
            </div>
          </div>
        </div>

        <ConvergenceChart
          series={series}
          xMax={historial.length - 1}
          selectedX={actual.generacion}
          onSelect={onGeneracion}
        />

        <div className="player">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => onGeneracion(Math.max(0, generacion - 1))}
            disabled={generacion === 0}
            aria-label="Generación anterior"
          >
            <Icon name="step-back" size={16} />
          </button>
          <button type="button" className="btn btn--primary btn--icon" onClick={onPlay} aria-label={reproduciendo ? 'Pausar' : 'Reproducir'}>
            <Icon name={reproduciendo ? 'pause' : 'play'} size={16} />
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => onGeneracion(Math.min(historial.length - 1, generacion + 1))}
            disabled={generacion === historial.length - 1}
            aria-label="Generación siguiente"
          >
            <Icon name="step-forward" size={16} />
          </button>

          <input
            className="player__range"
            type="range"
            min={0}
            max={historial.length - 1}
            value={generacion}
            onChange={(e) => onGeneracion(Number(e.target.value))}
            aria-label="Seleccionar generación"
          />

          <div className="player__readout">
            <span className="player__gen">G{actual.generacion}</span>
            <span className="player__value">{actual.max.toFixed(1)}</span>
            <span className="player__sub">máx · prom {actual.promedio.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="evolution__side">
        <div className="card generation-card">
          <div className="generation-card__head">
            <span className="card__eyebrow">Instantánea de la generación</span>
            <span className="gen-chip">G{actual.generacion}</span>
          </div>
          <div className="generation-stats">
            <div>
              <span>Máximo</span>
              <strong>{actual.max.toFixed(1)}</strong>
            </div>
            <div>
              <span>Promedio</span>
              <strong>{actual.promedio.toFixed(1)}</strong>
            </div>
            <div>
              <span>Mínimo</span>
              <strong>{actual.min.toFixed(1)}</strong>
            </div>
            <div>
              <span>Diversidad</span>
              <strong>{actual.diversidad}</strong>
            </div>
          </div>

          {operacion ? (
            <div className="op-card">
              <span className="card__eyebrow">
                <Icon name="layers" size={13} /> Última operación genética
              </span>
              <div className="op-card__row">
                <span>Cruce</span>
                <strong>{operacion.corte !== null ? `punto k = ${operacion.corte}` : 'no aplicado'}</strong>
              </div>
              <div className="op-card__row">
                <span>Padres</span>
                <strong>
                  {operacion.fitness_padres[0].toFixed(1)} · {operacion.fitness_padres[1].toFixed(1)}
                </strong>
              </div>
              <div className="op-card__row">
                <span>Hijos</span>
                <strong>
                  {operacion.fitness_hijos[0].toFixed(1)} · {operacion.fitness_hijos[1].toFixed(1)}
                </strong>
              </div>
              <div className="op-card__row">
                <span>Mutaciones</span>
                <strong>
                  {operacion.mutaciones.length === 0
                    ? 'ninguna'
                    : operacion.mutaciones.map((m) => `bit ${m.bit}`).join(', ')}
                </strong>
              </div>
              <p className="op-card__hint">
                Abra el <strong>Inspector</strong> para ver el corte y los bits mutados resaltados
                sobre el cromosoma.
              </p>
            </div>
          ) : (
            <p className="generation-card__empty">
              La generación 0 es la población inicial. Avance para ver cruces y mutaciones.
            </p>
          )}
        </div>

        <div className="card evolution__params">
          <span className="card__eyebrow">
            <Icon name="cpu" size={14} /> Parámetros de la corrida
          </span>
          <HyperParams config={config} onChange={onConfigChange} onRerun={onRerun} cargando={cargando} compacto />
        </div>
      </div>
    </section>
  )
}
