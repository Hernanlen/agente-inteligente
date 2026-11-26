import type { ConfigGA, ModeloId } from '../lib/types'
import { Icon } from './Icon'

interface HyperParamsProps {
  config: ConfigGA
  onChange: (config: ConfigGA) => void
  onRerun?: () => void
  cargando?: boolean
  compacto?: boolean
}

interface SliderProps {
  etiqueta: string
  ayuda: string
  valor: number
  min: number
  max: number
  paso: number
  formato: (valor: number) => string
  onChange: (valor: number) => void
}

function Slider({ etiqueta, ayuda, valor, min, max, paso, formato, onChange }: SliderProps) {
  return (
    <label className="slider">
      <span className="slider__head">
        <span>
          <span className="slider__label">{etiqueta}</span>
          <span className="slider__help">{ayuda}</span>
        </span>
        <span className="slider__value">{formato(valor)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="slider__range">
        <span>{formato(min)}</span>
        <span>{formato(max)}</span>
      </span>
    </label>
  )
}

const MODELOS: Array<{ id: ModeloId; nombre: string; detalle: string }> = [
  {
    id: 'estado_fijo',
    nombre: 'Estado fijo',
    detalle: 'Los 2 mejores generan 2 hijos que reemplazan a los 2 peores.',
  },
  {
    id: 'poblacional',
    nombre: 'Poblacional',
    detalle: 'Los hijos reemplazan directamente a sus padres.',
  },
]

export function HyperParams({
  config,
  onChange,
  onRerun,
  cargando = false,
  compacto = false,
}: HyperParamsProps) {
  const semillaAleatoria = () => {
    const valores = new Uint32Array(1)
    crypto.getRandomValues(valores)
    onChange({ ...config, semilla: valores[0] % 100000 })
  }

  return (
    <div className={`hyper ${compacto ? 'hyper--compact' : ''}`}>
      <div className="hyper__grid">
        <Slider
          etiqueta="Población (N)"
          ayuda="Individuos por generación"
          valor={config.poblacion}
          min={4}
          max={30}
          paso={1}
          formato={(v) => String(v)}
          onChange={(v) => onChange({ ...config, poblacion: v })}
        />
        <Slider
          etiqueta="Generaciones (G)"
          ayuda="Iteraciones evolutivas"
          valor={config.generaciones}
          min={5}
          max={60}
          paso={5}
          formato={(v) => String(v)}
          onChange={(v) => onChange({ ...config, generaciones: v })}
        />
        <Slider
          etiqueta="Cruce (p_c)"
          ayuda="Probabilidad de combinación"
          valor={config.pc}
          min={0}
          max={1}
          paso={0.05}
          formato={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => onChange({ ...config, pc: v })}
        />
        <Slider
          etiqueta="Mutación (p_m)"
          ayuda="Tasa por cada bit"
          valor={config.pm}
          min={0}
          max={0.2}
          paso={0.01}
          formato={(v) => `${(v * 100).toFixed(0)}%`}
          onChange={(v) => onChange({ ...config, pm: v })}
        />
      </div>

      <div className="hyper__modelo">
        <span className="field__label">Modelo de sustitución</span>
        <div className="segmented segmented--modelos">
          {MODELOS.map((modelo) => (
            <button
              key={modelo.id}
              type="button"
              className={`segmented__btn ${config.modelo === modelo.id ? 'is-active' : ''}`}
              onClick={() => onChange({ ...config, modelo: modelo.id })}
              aria-pressed={config.modelo === modelo.id}
            >
              <strong>{modelo.nombre}</strong>
              <span>{modelo.detalle}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="hyper__footer">
        <label className="seed">
          <span className="field__label">Semilla</span>
          <div className="seed__control">
            <input
              type="number"
              min={0}
              max={2147483647}
              value={config.semilla}
              onChange={(e) => onChange({ ...config, semilla: Math.max(0, Number(e.target.value) || 0) })}
            />
            <button type="button" className="btn btn--ghost btn--xs" onClick={semillaAleatoria}>
              <Icon name="refresh" size={14} /> Aleatoria
            </button>
          </div>
        </label>
        <div className="hyper__resumen">
          <Icon name="cpu" size={15} />
          <span>
            {config.poblacion * config.generaciones + config.poblacion} evaluaciones previstas
          </span>
        </div>
      </div>

      {onRerun ? (
        <button type="button" className="btn btn--primary hyper__run" onClick={onRerun} disabled={cargando}>
          {cargando ? <span className="spinner" /> : <Icon name="play" size={16} />}
          {cargando ? 'Ejecutando…' : 'Recalcular con estos parámetros'}
        </button>
      ) : null}
    </div>
  )
}
