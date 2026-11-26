import { useMemo } from 'react'
import type { ComparacionModelo, Resultado } from '../lib/types'
import { ConvergenceChart, type ChartSerie } from './ConvergenceChart'
import { Icon } from './Icon'

interface ComparatorProps {
  resultado: Resultado
}

const NOMBRE: Record<'estado_fijo' | 'poblacional', string> = {
  estado_fijo: 'Estado fijo',
  poblacional: 'Poblacional',
}

function Delta({ a, b }: { a: number; b: number }) {
  const delta = a - b
  const clase = delta > 0 ? 'is-up' : delta < 0 ? 'is-down' : 'is-flat'
  return (
    <span className={`delta ${clase}`}>
      {delta > 0 ? '+' : ''}
      {delta.toFixed(1)}
    </span>
  )
}

function Fila({
  etiqueta,
  fijo,
  poblacional,
  mejorEs,
  decimales = 1,
}: {
  etiqueta: string
  fijo: number
  poblacional: number
  mejorEs: 'mayor' | 'menor'
  decimales?: number
}) {
  const ganaFijo = mejorEs === 'mayor' ? fijo >= poblacional : fijo <= poblacional
  return (
    <tr>
      <td>{etiqueta}</td>
      <td className={ganaFijo ? 'is-best' : ''}>
        {fijo.toFixed(decimales)}
        {ganaFijo ? <Icon name="check" size={13} /> : null}
      </td>
      <td className={!ganaFijo ? 'is-best' : ''}>
        {poblacional.toFixed(decimales)}
        {!ganaFijo ? <Icon name="check" size={13} /> : null}
      </td>
      <td>
        <Delta a={fijo} b={poblacional} />
      </td>
    </tr>
  )
}

function resumen(c: ComparacionModelo) {
  const ultima = c.generaciones[c.generaciones.length - 1]
  const primera = c.generaciones[0]
  const estable = c.generaciones.findIndex((g) => g.max >= c.mejor - 0.05)
  return {
    mejor: c.mejor,
    promedio: c.promedio_final,
    diversidad: ultima?.diversidad ?? 0,
    salto: c.mejor - (primera?.max ?? 0),
    estancada: estable >= 0 ? estable : c.generaciones.length - 1,
  }
}

export function Comparator({ resultado }: ComparatorProps) {
  const fijo = resumen(resultado.comparacion.estado_fijo)
  const poblacional = resumen(resultado.comparacion.poblacional)
  const ganador: 'estado_fijo' | 'poblacional' =
    fijo.mejor >= poblacional.mejor ? 'estado_fijo' : 'poblacional'

  const series: ChartSerie[] = useMemo(
    () => [
      {
        id: 'fijo',
        nombre: 'Estado fijo · máximo',
        color: '#0b6b5b',
        puntos: resultado.comparacion.estado_fijo.generaciones.map((g) => ({
          x: g.generacion,
          y: g.max,
        })),
        area: true,
      },
      {
        id: 'pob',
        nombre: 'Poblacional · máximo',
        color: '#8a5a1f',
        dash: '6 4',
        puntos: resultado.comparacion.poblacional.generaciones.map((g) => ({
          x: g.generacion,
          y: g.max,
        })),
      },
    ],
    [resultado.comparacion],
  )

  const maxGen = Math.max(
    resultado.comparacion.estado_fijo.generaciones.length,
    resultado.comparacion.poblacional.generaciones.length,
  )

  return (
    <section className="comparator">
      <div className="comparator__hero card">
        <div>
          <span className="card__eyebrow">
            <Icon name="compare" size={14} /> Comparador de modelos de sustitución
          </span>
          <h2>¿Qué modelo evoluciona mejor este perfil?</h2>
          <p>
            Ambos modelos parten de la misma población inicial (semilla {resultado.comparacion.semilla}).
            El estado fijo preserva a los dos mejores; el poblacional reemplaza a los padres por sus
            hijos.
          </p>
        </div>
        <div className={`comparator__winner comparator__winner--${ganador}`}>
          <span>Mejor aptitud</span>
          <strong>{NOMBRE[ganador]}</strong>
          <em>f(I) = {Math.max(fijo.mejor, poblacional.mejor).toFixed(1)}</em>
        </div>
      </div>

      <div className="comparator__grid">
        <div className="card comparator__chart">
          <div className="section-head section-head--tight">
            <div>
              <span className="card__eyebrow">Convergencia comparada</span>
              <h3>Aptitud máxima por generación</h3>
            </div>
          </div>
          <ConvergenceChart
            series={series}
            xMax={maxGen - 1}
            height={280}
            yMin={80}
            yMax={96}
            yTicks={[80, 84, 88, 92, 96]}
          />
        </div>

        <div className="comparator__cards">
          {(
            [
              ['estado_fijo', fijo, '#0b6b5b'],
              ['poblacional', poblacional, '#8a5a1f'],
            ] as const
          ).map(([id, datos, color]) => (
            <div className={`card model-card ${ganador === id ? 'model-card--win' : ''}`} key={id}>
              <div className="model-card__head">
                <span className="model-card__dot" style={{ background: color }} />
                <div>
                  <strong>{NOMBRE[id]}</strong>
                  <span>
                    {id === 'estado_fijo'
                      ? '2 mejores → 2 hijos reemplazan a los 2 peores'
                      : 'Hijos reemplazan a sus padres'}
                  </span>
                </div>
                {ganador === id ? <span className="pill pill--ok pill--sm">Ganador</span> : null}
              </div>
              <div className="model-card__stats">
                <div>
                  <span>Mejor f(I)</span>
                  <strong>{datos.mejor.toFixed(1)}</strong>
                </div>
                <div>
                  <span>Promedio final</span>
                  <strong>{datos.promedio.toFixed(1)}</strong>
                </div>
                <div>
                  <span>Mejora total</span>
                  <strong>+{datos.salto.toFixed(1)}</strong>
                </div>
                <div>
                  <span>Estabiliza en</span>
                  <strong>G{datos.estancada}</strong>
                </div>
              </div>
            </div>
          ))}

          <div className="card comparator__table-card">
            <span className="card__eyebrow">Lectura numérica</span>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Métrica</th>
                  <th>Fijo</th>
                  <th>Poblacional</th>
                  <th>Δ</th>
                </tr>
              </thead>
              <tbody>
                <Fila etiqueta="Mejor f(I)" fijo={fijo.mejor} poblacional={poblacional.mejor} mejorEs="mayor" />
                <Fila
                  etiqueta="Promedio final"
                  fijo={fijo.promedio}
                  poblacional={poblacional.promedio}
                  mejorEs="mayor"
                />
                <Fila
                  etiqueta="Diversidad final"
                  fijo={fijo.diversidad}
                  poblacional={poblacional.diversidad}
                  mejorEs="mayor"
                />
                <Fila
                  etiqueta="Generación de estabilización"
                  fijo={fijo.estancada}
                  poblacional={poblacional.estancada}
                  mejorEs="menor"
                  decimales={0}
                />
              </tbody>
            </table>
            <p className="compare-table__note">
              <Icon name="info" size={13} /> La misma semilla no implica el mismo recorrido: el modelo
              de sustitución cambia qué individuos sobreviven y, por tanto, qué padres se cruzan.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
