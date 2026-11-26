import { fmtBs, fmtHoras } from '../lib/format'
import type { Resultado } from '../lib/types'
import { Gauge } from './Gauge'
import { Icon } from './Icon'

interface SummaryCardsProps {
  resultado: Resultado
}

export function SummaryCards({ resultado }: SummaryCardsProps) {
  const { plan, mejor, evaluaciones, historial } = resultado
  const completados = plan.pasos.filter((p) => p.estado === 'completado').length
  const riesgoTono =
    plan.riesgo.nivel === 'bajo' ? 'ok' : plan.riesgo.nivel === 'medio' ? 'warn' : 'danger'

  return (
    <section className="summary" aria-label="Resumen del plan óptimo">
      <div className="summary__score card">
        <div className="summary__score-head">
          <div>
            <span className="card__eyebrow">Idoneidad del mejor individuo</span>
            <h2>
              f(I) = <strong>{mejor.fitness.toFixed(1)}</strong>
              <span className="summary__score-max"> / 100</span>
            </h2>
            <p>
              Cromosoma <code>{mejor.cromosoma}</code>
            </p>
          </div>
          <Gauge valor={mejor.fitness} etiqueta="Aptitud" tamano={116} />
        </div>
        <div className="summary__subscores">
          {(
            [
              ['C', 'Cumplimiento', mejor.subpuntajes.C, 'var(--c-1)'],
              ['T', 'Tiempo', mejor.subpuntajes.T, 'var(--c-2)'],
              ['E', 'Economía', mejor.subpuntajes.E, 'var(--c-3)'],
              ['A', 'Aprobación', mejor.subpuntajes.A, 'var(--c-4)'],
            ] as const
          ).map(([clave, nombre, valor, color]) => (
            <div className="subscore" key={clave} title={`${nombre}: ${valor}/100`}>
              <span className="subscore__top">
                <span className="subscore__key" style={{ background: color }}>
                  {clave}
                </span>
                <span className="subscore__name">{nombre}</span>
                <strong>{valor.toFixed(1)}</strong>
              </span>
              <span className="subscore__bar">
                <i style={{ width: `${valor}%`, background: color }} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="summary__tiles">
        <article className="stat card">
          <span className="stat__icon stat__icon--time">
            <Icon name="clock" size={18} />
          </span>
          <span className="stat__label">Tiempo total</span>
          <strong className="stat__value">{fmtHoras(plan.tiempo_total_horas)}</strong>
          <span className="stat__hint">{plan.dias_estimados} día(s) de gestión estimados</span>
        </article>

        <article className="stat card">
          <span className="stat__icon stat__icon--cost">
            <Icon name="coins" size={18} />
          </span>
          <span className="stat__label">Presupuesto</span>
          <strong className="stat__value">{fmtBs(plan.costo_total)}</strong>
          <span className="stat__hint">Incluye transporte y trámites</span>
        </article>

        <article className="stat card">
          <span className={`stat__icon stat__icon--${riesgoTono}`}>
            <Icon name={riesgoTono === 'ok' ? 'shield' : 'alert'} size={18} />
          </span>
          <span className="stat__label">Riesgo de observación</span>
          <strong className="stat__value">{plan.riesgo.porcentaje.toFixed(1)}%</strong>
          <span className={`stat__hint stat__hint--${riesgoTono}`}>Nivel {plan.riesgo.nivel}</span>
        </article>

        <article className="stat card">
          <span className="stat__icon stat__icon--eval">
            <Icon name="cpu" size={18} />
          </span>
          <span className="stat__label">Evaluaciones</span>
          <strong className="stat__value">{evaluaciones.toLocaleString('es-BO')}</strong>
          <span className="stat__hint">
            {historial.length - 1} generaciones · {completados}/{plan.pasos.length} hitos ya listos
          </span>
        </article>
      </div>
    </section>
  )
}
