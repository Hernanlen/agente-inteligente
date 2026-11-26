import {
  CATEGORIAS,
  CATEGORIA_IDS,
  PRIORIDADES,
  PRIORIDAD_IDS,
  ZONAS,
  ZONA_IDS,
} from '../lib/knowledge'
import type {
  CategoriaId,
  ConfigGA,
  Perfil,
  PrioridadId,
  Requisitos,
  Validacion,
  ZonaId,
} from '../lib/types'
import { Icon, type IconName } from './Icon'
import { HyperParams } from './HyperParams'

interface ProfileFormProps {
  perfil: Perfil
  onChange: (perfil: Perfil) => void
  config: ConfigGA
  onConfigChange: (config: ConfigGA) => void
  validacion: Validacion
  onSubmit: () => void
  cargando: boolean
  onEjemplo: () => void
}

const REQUISITOS_UI: Array<{
  id: keyof Requisitos
  titulo: string
  detalle: string
  icono: IconName
}> = [
  {
    id: 'medico',
    titulo: 'Certificado médico',
    detalle: 'Aptitud física y psicológica',
    icono: 'activity',
  },
  {
    id: 'autoescuela',
    titulo: 'Autoescuela',
    detalle: 'Curso y certificado de conducción',
    icono: 'school',
  },
  {
    id: 'antecedentes',
    titulo: 'Antecedentes 3 en 1',
    detalle: 'FELCC, FELCN y Tránsito',
    icono: 'shield',
  },
  {
    id: 'deposito',
    titulo: 'Depósito del arancel',
    detalle: 'Ventanilla o Pago QR',
    icono: 'wallet',
  },
]

const PRIORIDAD_UI: Record<PrioridadId, { icono: IconName; detalle: string }> = {
  equilibrado: { icono: 'activity', detalle: 'Balance entre las cuatro dimensiones' },
  tiempo: { icono: 'clock', detalle: 'Menos horas y días de espera' },
  costo: { icono: 'coins', detalle: 'Menor gasto total en bolivianos' },
  aprobacion: { icono: 'shield', detalle: 'Máxima seguridad documental' },
}

export function ProfileForm({
  perfil,
  onChange,
  config,
  onConfigChange,
  validacion,
  onSubmit,
  cargando,
  onEjemplo,
}: ProfileFormProps) {
  const categoria = CATEGORIAS[perfil.categoria]

  const setRequisito = (clave: keyof Requisitos, valor: boolean) => {
    onChange({ ...perfil, requisitos: { ...perfil.requisitos, [clave]: valor } })
  }

  return (
    <form
      className="card form-card"
      onSubmit={(evento) => {
        evento.preventDefault()
        if (validacion.habilitado && !cargando) onSubmit()
      }}
    >
      <div className="form-card__head">
        <div>
          <span className="step-badge">01 / 03</span>
          <h2>Perfil del postulante</h2>
          <p>Los sensores del agente capturan los datos habilitantes del trámite.</p>
        </div>
        <button type="button" className="link-btn" onClick={onEjemplo}>
          Caso de ejemplo
        </button>
      </div>

      <div className="field">
        <label htmlFor="nombre" className="field__label">
          Nombre <span className="field__optional">(opcional)</span>
        </label>
        <input
          id="nombre"
          className="input"
          type="text"
          placeholder="Ej. Hernán Laruta"
          value={perfil.nombre}
          maxLength={80}
          onChange={(e) => onChange({ ...perfil, nombre: e.target.value })}
        />
      </div>

      <div className="field-grid field-grid--2">
        <div className="field">
          <label htmlFor="edad" className="field__label">
            Edad
          </label>
          <div className="input-suffix">
            <input
              id="edad"
              className="input"
              type="number"
              min={15}
              max={90}
              value={perfil.edad}
              onChange={(e) => onChange({ ...perfil, edad: Number(e.target.value) })}
            />
            <span>años</span>
          </div>
          <span className="field__hint">Mínimo {categoria.edad_minima} años para {perfil.categoria}.</span>
        </div>

        <div className="field">
          <span className="field__label">Estado de la Cédula de Identidad</span>
          <div className="segmented">
            <button
              type="button"
              className={`segmented__btn ${perfil.ci_vigente ? 'is-active' : ''}`}
              onClick={() => onChange({ ...perfil, ci_vigente: true })}
              aria-pressed={perfil.ci_vigente}
            >
              Vigente
            </button>
            <button
              type="button"
              className={`segmented__btn ${!perfil.ci_vigente ? 'is-active is-danger' : ''}`}
              onClick={() => onChange({ ...perfil, ci_vigente: false })}
              aria-pressed={!perfil.ci_vigente}
            >
              Vencida
            </button>
          </div>
          <span className="field__hint">Es una regla habilitante obligatoria.</span>
        </div>
      </div>

      <div className="field">
        <span className="field__label">Categoría deseada</span>
        <div className="choice-grid">
          {CATEGORIA_IDS.map((id: CategoriaId) => {
            const item = CATEGORIAS[id]
            const activa = perfil.categoria === id
            return (
              <button
                key={id}
                type="button"
                className={`choice choice--categoria ${activa ? 'is-active' : ''}`}
                onClick={() => onChange({ ...perfil, categoria: id })}
                aria-pressed={activa}
              >
                <span className="choice__letter">{id}</span>
                <span className="choice__body">
                  <strong>{item.nombre.replace(/\s+[A-Z]$/, '')}</strong>
                  <span>{item.edad_minima}+ · {item.arancel} Bs</span>
                </span>
                {activa ? <Icon name="check" size={16} className="choice__check" /> : null}
              </button>
            )
          })}
        </div>
        <span className="field__hint">{categoria.tipo_vehiculo}</span>
      </div>

      <div className="field">
        <span className="field__label">Zona de residencia</span>
        <div className="choice-grid">
          {ZONA_IDS.map((id: ZonaId) => {
            const activa = perfil.zona === id
            return (
              <button
                key={id}
                type="button"
                className={`choice choice--zona ${activa ? 'is-active' : ''}`}
                onClick={() => onChange({ ...perfil, zona: id })}
                aria-pressed={activa}
              >
                <Icon name="pin" size={16} />
                <span className="choice__body">
                  <strong>{ZONAS[id].nombre}</strong>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="form-section">
        <div className="form-section__head">
          <div>
            <span className="field__label">Estado actual del trámite</span>
            <p className="field__hint">Marque lo que ya tiene: el plan ajusta tiempos y costos pendientes.</p>
          </div>
          <span className="mini-badge">Opcional</span>
        </div>

        <div className="requisitos">
          {REQUISITOS_UI.map((item) => {
            const activo = perfil.requisitos[item.id]
            const costo =
              item.id === 'medico'
                ? '50 Bs'
                : item.id === 'antecedentes'
                  ? '150 Bs'
                  : item.id === 'deposito'
                    ? `${categoria.arancel} Bs`
                    : 'según curso'
            return (
              <label key={item.id} className={`check-row ${activo ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setRequisito(item.id, e.target.checked)}
                />
                <span className="check-row__box">
                  <Icon name="check" size={14} />
                </span>
                <span className="check-row__icon">
                  <Icon name={item.icono} size={17} />
                </span>
                <span className="check-row__body">
                  <strong>{item.titulo}</strong>
                  <span>{item.detalle}</span>
                </span>
                <span className="check-row__cost">{costo}</span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="form-section">
        <div className="form-section__head">
          <div>
            <span className="field__label">Preferencia de optimización</span>
            <p className="field__hint">Ajusta los pesos de la función de idoneidad f(I).</p>
          </div>
        </div>

        <div className="priority-grid">
          {PRIORIDAD_IDS.map((id) => {
            const prioridad = PRIORIDADES[id]
            const activa = perfil.prioridad === id
            return (
              <button
                key={id}
                type="button"
                className={`priority ${activa ? 'is-active' : ''}`}
                onClick={() => onChange({ ...perfil, prioridad: id })}
                aria-pressed={activa}
              >
                <span className="priority__head">
                  <span className="priority__icon">
                    <Icon name={PRIORIDAD_UI[id].icono} size={17} />
                  </span>
                  <strong>{prioridad.nombre}</strong>
                  {activa ? <Icon name="check" size={15} className="priority__check" /> : null}
                </span>
                <span className="priority__detail">{PRIORIDAD_UI[id].detalle}</span>
                <span className="priority__weights" aria-hidden="true">
                  {(['C', 'T', 'E', 'A'] as const).map((clave) => (
                    <span key={clave} title={`${clave}: ${Math.round(prioridad.pesos[clave] * 100)}%`}>
                      <i style={{ width: `${prioridad.pesos[clave] * 100}%` }} />
                    </span>
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <details className="advanced">
        <summary>
          <span>
            <Icon name="cpu" size={16} /> Parámetros del algoritmo genético
          </span>
          <Icon name="chevron-down" size={16} className="advanced__chevron" />
        </summary>
        <div className="advanced__body">
          <HyperParams config={config} onChange={onConfigChange} compacto />
        </div>
      </details>

      {validacion.bloqueos.length > 0 ? (
        <div className="validation validation--error" role="alert">
          <div className="validation__icon">
            <Icon name="alert" size={20} />
          </div>
          <div>
            <strong>Planificación detenida por el pre-validador</strong>
            {validacion.bloqueos.map((bloqueo) => (
              <div key={bloqueo.codigo} className="validation__item">
                <span>{bloqueo.titulo}</span>
                <p>{bloqueo.mensaje}</p>
                <span className="validation__req">
                  <Icon name="flag" size={13} /> {bloqueo.requisito}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="validation validation--ok">
          <div className="validation__icon">
            <Icon name="check" size={18} />
          </div>
          <div>
            <strong>Perfil habilitado</strong>
            <p>
              {categoria.edad_minima} años cumplidos y C.I. vigente verificados. El agente puede
              iniciar la evolución.
            </p>
          </div>
        </div>
      )}

      <button
        type="submit"
        className="btn btn--primary btn--lg form-card__submit"
        disabled={!validacion.habilitado || cargando}
      >
        {cargando ? <span className="spinner" /> : <Icon name="sparkles" size={18} />}
        {cargando ? 'Evolucionando población…' : 'Ejecutar agente evolutivo'}
        {!cargando ? <Icon name="arrow-right" size={18} /> : null}
      </button>

      <p className="form-card__foot">
        <Icon name="shield" size={13} /> Cálculo local en el navegador si no hay conexión. Datos
        referenciales con fines académicos.
      </p>
    </form>
  )
}
