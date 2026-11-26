import { useState } from 'react'
import { fmtBs, fmtHoras } from '../lib/format'
import type { Plan, Paso } from '../lib/types'
import { Icon, type IconName } from './Icon'

interface RoadmapProps {
  plan: Plan
}

const ICONO_PASO: Record<string, IconName> = {
  medico: 'activity',
  autoescuela: 'school',
  antecedentes: 'shield',
  banco: 'wallet',
  revision: 'clipboard',
  segip: 'flag',
}

function PasoTimeline({ paso, ultimo }: { paso: Paso; ultimo: boolean }) {
  const [abierto, setAbierto] = useState(false)
  const hecho = paso.estado === 'completado'

  return (
    <li className={`paso ${hecho ? 'paso--done' : ''}`}>
      <div className="paso__rail">
        <span className="paso__dot">
          {hecho ? <Icon name="check" size={14} /> : <span>{paso.orden}</span>}
        </span>
        {!ultimo ? <span className="paso__line" /> : null}
      </div>

      <div className="paso__card card">
        <div className="paso__head">
          <span className={`paso__icon paso__icon--${paso.clave}`}>
            <Icon name={ICONO_PASO[paso.clave] ?? 'route'} size={18} />
          </span>
          <div className="paso__title">
            <div className="paso__title-row">
              <h3>{paso.titulo}</h3>
              <span className={`pill ${hecho ? 'pill--ok' : 'pill--pending'}`}>
                {hecho ? 'Ya obtenido' : 'Pendiente'}
              </span>
            </div>
            <p className="paso__place">
              <Icon name="pin" size={13} /> {paso.institucion} · {paso.lugar}
            </p>
          </div>
          <div className="paso__meta">
            <span>
              <Icon name="clock" size={13} /> {fmtHoras(paso.duracion_horas)}
            </span>
            <span>
              <Icon name="coins" size={13} /> {paso.costo > 0 ? fmtBs(paso.costo) : 'Sin costo'}
            </span>
          </div>
        </div>

        <p className="paso__desc">{paso.descripcion}</p>

        <button
          type="button"
          className="paso__toggle"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
        >
          <Icon name="file" size={14} />
          Documentos de este paso ({paso.documentos.length})
          <Icon name={abierto ? 'chevron-down' : 'chevron-right'} size={14} />
        </button>

        {abierto ? (
          <ul className="paso__docs">
            {paso.documentos.map((doc) => (
              <li key={doc}>
                <Icon name="check" size={13} /> {doc}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  )
}

export function Roadmap({ plan }: RoadmapProps) {
  return (
    <section className="roadmap">
      <div className="section-head">
        <div>
          <span className="card__eyebrow">
            <Icon name="route" size={14} /> Hoja de ruta decodificada
          </span>
          <h2>{plan.secuencia}</h2>
          <p>
            El cromosoma ganador se traduce en {plan.pasos.length} hitos. Los pasos marcados como
            «ya obtenido» no vuelven a sumar tiempo ni costo.
          </p>
        </div>
        <div className="roadmap__sede card">
          <span className="roadmap__sede-icon">
            <Icon name="pin" size={18} />
          </span>
          <div>
            <span className="card__eyebrow">Sede asignada</span>
            <strong>{plan.sede.nombre}</strong>
            <p>{plan.sede.direccion}</p>
            <div className="roadmap__sede-meta">
              <span>{plan.franja.etiqueta}</span>
              <span>Espera ≈ {plan.sede.espera_estimada_min} min</span>
              <span>Viaje ≈ {plan.sede.viaje_min} min</span>
            </div>
          </div>
        </div>
      </div>

      <div className="roadmap__grid">
        <ol className="timeline">
          {plan.pasos.map((paso, i) => (
            <PasoTimeline key={`${paso.clave}-${paso.orden}`} paso={paso} ultimo={i === plan.pasos.length - 1} />
          ))}
        </ol>

        <aside className="roadmap__aside">
          <div className="card mini-panel">
            <span className="card__eyebrow">Decisiones del cromosoma</span>
            <ul className="decision-list">
              <li>
                <span>Secuencia</span>
                <strong>{plan.secuencia}</strong>
              </li>
              <li>
                <span>Franja horaria</span>
                <strong>{plan.franja.nombre}</strong>
              </li>
              <li>
                <span>Modalidad de pago</span>
                <strong>{plan.pago.canal}</strong>
              </li>
              <li>
                <span>Preparación</span>
                <strong>{plan.preparacion.etiqueta}</strong>
              </li>
              <li>
                <span>Revisión documental</span>
                <strong>{plan.revision.etiqueta}</strong>
              </li>
              <li>
                <span>Categoría</span>
                <strong>
                  {plan.categoria.id} · {plan.categoria.nombre}
                </strong>
              </li>
            </ul>
          </div>

          {plan.advertencias.length > 0 ? (
            <div className="card mini-panel mini-panel--warn">
              <span className="card__eyebrow">
                <Icon name="alert" size={14} /> Observaciones del agente
              </span>
              <ul className="warn-list">
                {plan.advertencias.map((aviso) => (
                  <li key={aviso}>{aviso}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="card mini-panel mini-panel--ok">
              <span className="card__eyebrow">
                <Icon name="check" size={14} /> Sin observaciones
              </span>
              <p className="mini-panel__text">
                El plan no activa penalizaciones normativas ni genes inválidos.
              </p>
            </div>
          )}

          <div className="card mini-panel mini-panel--note">
            <span className="card__eyebrow">
              <Icon name="info" size={14} /> Nota académica
            </span>
            <p className="mini-panel__text">{plan.nota}</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
