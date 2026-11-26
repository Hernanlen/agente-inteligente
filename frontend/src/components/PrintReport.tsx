import { decodificar } from '../lib/engine'
import { fechaLarga } from '../lib/format'
import type { Generacion, Resultado } from '../lib/types'

function PrintConvergence({ historial }: { historial: Generacion[] }) {
  const ancho = 720
  const alto = 186
  const margen = { arriba: 10, derecha: 12, abajo: 24, izquierda: 30 }
  const anchoPlot = ancho - margen.izquierda - margen.derecha
  const altoPlot = alto - margen.arriba - margen.abajo
  const minimo = Math.min(...historial.map((h) => h.min))
  const yMin = Math.max(0, Math.floor(minimo / 10) * 10 - 10)
  const rango = Math.max(1, 100 - yMin)
  const total = Math.max(1, historial.length - 1)
  const x = (i: number) => margen.izquierda + (i / total) * anchoPlot
  const y = (valor: number) => margen.arriba + ((100 - valor) / rango) * altoPlot
  const linea = (clave: 'max' | 'promedio' | 'min') =>
    historial.map((h, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(h[clave]).toFixed(1)}`).join(' ')
  const ticksY = [yMin, Math.round((yMin + 100) / 2), 100]

  return (
    <div className="print-chart">
      <svg viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label="Curva de convergencia del algoritmo genético">
        {ticksY.map((valor) => (
          <g key={valor}>
            <line
              x1={margen.izquierda}
              x2={ancho - margen.derecha}
              y1={y(valor)}
              y2={y(valor)}
              className="print-chart__grid"
            />
            <text x={margen.izquierda - 6} y={y(valor) + 3} className="print-chart__tick" textAnchor="end">
              {valor}
            </text>
          </g>
        ))}
        <line
          x1={margen.izquierda}
          x2={ancho - margen.derecha}
          y1={margen.arriba + altoPlot}
          y2={margen.arriba + altoPlot}
          className="print-chart__axis"
        />
        <path d={linea('min')} className="print-chart__line print-chart__line--min" />
        <path d={linea('promedio')} className="print-chart__line print-chart__line--prom" />
        <path d={linea('max')} className="print-chart__line print-chart__line--max" />
        <text x={margen.izquierda} y={alto - 6} className="print-chart__tick">
          G0
        </text>
        <text x={ancho - margen.derecha} y={alto - 6} className="print-chart__tick" textAnchor="end">
          G{historial[historial.length - 1].generacion}
        </text>
      </svg>
      <div className="print-chart__legend">
        <span><i className="print-chart__dot print-chart__dot--max" /> Máximo</span>
        <span><i className="print-chart__dot print-chart__dot--prom" /> Promedio</span>
        <span><i className="print-chart__dot print-chart__dot--min" /> Mínimo</span>
      </div>
    </div>
  )
}

interface PrintReportProps {
  resultado: Resultado
  checklist: Record<string, boolean>
}

export function PrintReport({ resultado, checklist }: PrintReportProps) {
  const { plan, mejor, historial } = resultado
  const genes = decodificar(mejor.cromosoma).genes
  const paso = Math.max(1, Math.floor(historial.length / 12))
  const muestras = historial.filter((_, i) => i % paso === 0 || i === historial.length - 1)

  return (
    <article className="print-report" aria-hidden="true">
      <header className="print-report__head">
        <div>
          <span className="print-report__brand">SEGIP·AI — Planificador Evolutivo</span>
          <h1>Evidencia del plan de licencia de conducir</h1>
          <p>
            Agente inteligente con Algoritmos Genéticos · SEGIP-SEGELIC La Paz / El Alto · UMSA
          </p>
        </div>
        <div className="print-report__date">{fechaLarga()}</div>
      </header>

      <section className="print-report__grid">
        <div>
          <h2>Postulante</h2>
          <p>
            <strong>{plan.perfil.nombre || 'Sin nombre'}</strong> · {plan.perfil.edad} años ·{' '}
            {plan.perfil.zona}
          </p>
          <p>
            Categoría {plan.categoria.id} ({plan.categoria.nombre}) · Prioridad {plan.perfil.prioridad}
          </p>
        </div>
        <div>
          <h2>Resultado del AG</h2>
          <p>
            Cromosoma <code>{mejor.cromosoma}</code> · f(I) = <strong>{mejor.fitness.toFixed(1)}/100</strong>
          </p>
          <p>
            C={mejor.subpuntajes.C} · T={mejor.subpuntajes.T} · E={mejor.subpuntajes.E} · A=
            {mejor.subpuntajes.A} · Penalización={mejor.penalizacion}
          </p>
          <p>
            Modelo {resultado.modelo} · {resultado.evaluaciones} evaluaciones · Semilla{' '}
            {resultado.config.semilla}
          </p>
        </div>
      </section>

      <section>
        <h2>Hoja de ruta óptima</h2>
        <table className="print-table print-table--route">
          <thead>
            <tr>
              <th>#</th>
              <th>Paso</th>
              <th>Institución / lugar</th>
              <th>Duración</th>
              <th>Costo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {plan.pasos.map((p) => (
              <tr key={`${p.clave}-${p.orden}`}>
                <td>{p.orden}</td>
                <td>{p.titulo}</td>
                <td>
                  {p.institucion} — {p.lugar}
                </td>
                <td>{p.duracion_horas} h</td>
                <td>{p.costo} Bs</td>
                <td>{p.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="print-report__totals">
          Tiempo total: <strong>{plan.tiempo_total_horas} h</strong> · Días estimados:{' '}
          <strong>{plan.dias_estimados}</strong> · Costo total: <strong>{plan.costo_total} Bs</strong> ·
          Riesgo: <strong>{plan.riesgo.porcentaje}% ({plan.riesgo.nivel})</strong>
        </p>
      </section>

      <section className="print-report__grid">
        <div>
          <h2>Desglose de costos</h2>
          <table className="print-table print-table--compact">
            <tbody>
              {plan.costo_desglose.map((item) => (
                <tr key={item.concepto}>
                  <td>{item.concepto}</td>
                  <td className="num">{item.monto} Bs</td>
                </tr>
              ))}
              <tr className="print-table__total">
                <td>Total</td>
                <td className="num">{plan.costo_total} Bs</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h2>Checklist documental</h2>
          <ul className="print-checklist">
            {plan.checklist.map((item) => (
              <li key={item.id}>
                [{checklist[item.id] ?? item.listo ? 'x' : ' '}] {item.documento}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2>Decisiones del cromosoma óptimo</h2>
        <table className="print-table print-table--compact print-table--genes">
          <tbody>
            {genes.map((gene) => (
              <tr key={gene.gen}>
                <td>
                  Gen {gene.gen} · {gene.nombre}
                </td>
                <td>{gene.etiqueta}</td>
                <td className="num">
                  {gene.bits} ({gene.valor})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="print-report__totals">
          Subpuntajes: C={mejor.subpuntajes.C} · T={mejor.subpuntajes.T} · E={mejor.subpuntajes.E} ·
          A={mejor.subpuntajes.A} · Penalización={mejor.penalizacion} · Modelo {resultado.modelo}
        </p>
      </section>

      <section className="print-report__page-break">
        <h2>Convergencia del algoritmo genético</h2>
        <PrintConvergence historial={historial} />
        <table className="print-table print-table--compact">
          <thead>
            <tr>
              <th>Generación</th>
              <th className="num">Máximo</th>
              <th className="num">Promedio</th>
              <th className="num">Mínimo</th>
              <th className="num">Diversidad</th>
            </tr>
          </thead>
          <tbody>
            {muestras.map((h) => (
              <tr key={h.generacion}>
                <td>{h.generacion}</td>
                <td className="num">{h.max}</td>
                <td className="num">{h.promedio}</td>
                <td className="num">{h.min}</td>
                <td className="num">{h.diversidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Comparación de modelos</h2>
        <table className="print-table print-table--compact">
          <thead>
            <tr>
              <th>Modelo</th>
              <th className="num">Mejor f(I)</th>
              <th className="num">Promedio final</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Estado fijo</td>
              <td className="num">{resultado.comparacion.estado_fijo.mejor}</td>
              <td className="num">{resultado.comparacion.estado_fijo.promedio_final}</td>
            </tr>
            <tr>
              <td>Poblacional</td>
              <td className="num">{resultado.comparacion.poblacional.mejor}</td>
              <td className="num">{resultado.comparacion.poblacional.promedio_final}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>Lectura de los resultados</h2>
        <p className="print-report__reading">
          El máximo asciende desde {historial[0].max.toFixed(1)} hasta {historial[historial.length - 1].max.toFixed(1)}
          {' '}y se estabiliza en la mejor combinación encontrada. El promedio refleja la aptitud media de la
          población y el mínimo evidencia la presión de selección: los individuos con genes inválidos reciben
          una penalización de 45 puntos por gen. La diversidad indica cuántos cromosomas distintos sobreviven
          en cada generación; al descender, la población converge.
        </p>
      </section>

      <footer className="print-report__foot">
        <p>{plan.nota}</p>
        <div className="print-report__sign">
          <span>Firma del postulante</span>
          <span>Firma del evaluador</span>
        </div>
      </footer>
    </article>
  )
}
