import type { ChecklistItem } from '../lib/types'
import { Icon } from './Icon'

interface ChecklistProps {
  items: ChecklistItem[]
  estado: Record<string, boolean>
  onToggle: (id: string, valor: boolean) => void
  onReiniciar: () => void
}

export function Checklist({ items, estado, onToggle, onReiniciar }: ChecklistProps) {
  const marcados = items.filter((item) => estado[item.id] ?? item.listo).length
  const obligatorios = items.filter((item) => item.obligatorio)
  const obligatoriosListos = obligatorios.filter((item) => estado[item.id] ?? item.listo).length
  const progreso = Math.round((marcados / items.length) * 100)
  const listo = marcados === items.length

  return (
    <section className="card checklist">
      <div className="checklist__head">
        <div>
          <span className="card__eyebrow">
            <Icon name="clipboard" size={14} /> Checklist documental interactivo
          </span>
          <h2>
            {marcados} de {items.length} documentos listos
          </h2>
          <p>
            {obligatoriosListos}/{obligatorios.length} obligatorios verificados. El avance se guarda
            en este navegador.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          onClick={onReiniciar}
          disabled={marcados === 0}
        >
          <Icon name="reset" size={14} /> Reiniciar
        </button>
      </div>

      <div className={`progress ${listo ? 'progress--done' : ''}`}>
        <span className="progress__bar" style={{ width: `${progreso}%` }} />
        <span className="progress__label">{progreso}%</span>
      </div>

      <ul className="checklist__list">
        {items.map((item) => {
          const activo = estado[item.id] ?? item.listo
          return (
            <li key={item.id}>
              <label className={`check-item ${activo ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => onToggle(item.id, e.target.checked)}
                />
                <span className="check-item__box">
                  <Icon name="check" size={14} />
                </span>
                <span className="check-item__body">
                  <span className="check-item__title">
                    {item.documento}
                    <span className={`pill pill--sm ${item.obligatorio ? 'pill--req' : 'pill--soft'}`}>
                      {item.obligatorio ? 'Obligatorio' : 'Recomendado'}
                    </span>
                  </span>
                  <span className="check-item__detail">{item.detalle}</span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      {listo ? (
        <div className="checklist__ready">
          <Icon name="shield" size={18} />
          <div>
            <strong>Carpeta completa</strong>
            <p>Puede presentarse en el Área de Descarte con el riesgo de observación minimizado.</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
