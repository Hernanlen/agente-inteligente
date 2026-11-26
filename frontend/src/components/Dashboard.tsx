import type { ConfigGA, Resultado, Vista } from '../lib/types'
import { Checklist } from './Checklist'
import { Comparator } from './Comparator'
import { CostBreakdown } from './CostBreakdown'
import { EvolutionPanel } from './EvolutionPanel'
import { Icon } from './Icon'
import { Inspector } from './Inspector'
import { Methodology } from './Methodology'
import { Roadmap } from './Roadmap'
import { SummaryCards } from './SummaryCards'

interface DashboardProps {
  resultado: Resultado
  vista: Vista
  generacion: number
  onGeneracion: (indice: number) => void
  reproduciendo: boolean
  onPlay: () => void
  seleccionado: string | null
  onSeleccionar: (cromosoma: string) => void
  config: ConfigGA
  onConfigChange: (config: ConfigGA) => void
  onRerun: () => void
  cargando: boolean
  checklist: Record<string, boolean>
  onToggleChecklist: (id: string, valor: boolean) => void
  onReiniciarChecklist: () => void
  onEditarPerfil: () => void
  fuente: 'api' | 'offline' | 'detectando'
  duracion?: number
}

export function Dashboard({
  resultado,
  vista,
  generacion,
  onGeneracion,
  reproduciendo,
  onPlay,
  seleccionado,
  onSeleccionar,
  config,
  onConfigChange,
  onRerun,
  cargando,
  checklist,
  onToggleChecklist,
  onReiniciarChecklist,
  onEditarPerfil,
  fuente,
  duracion,
}: DashboardProps) {
  const { plan } = resultado

  return (
    <main className="dashboard">
      <div className="container">
        <section className="result-bar">
          <div className="result-bar__main">
            <span className="result-bar__eyebrow">
              <Icon name="sparkles" size={14} /> Plan óptimo encontrado
            </span>
            <h1>
              {plan.perfil.nombre ? `${plan.perfil.nombre}, ` : ''}
              licencia <span className="nowrap">categoría {plan.categoria.id}</span>
            </h1>
            <div className="result-bar__chips">
              <span className="chip">
                <Icon name="pin" size={13} /> {plan.sede.nombre}
              </span>
              <span className="chip">
                <Icon name="clock" size={13} /> {plan.franja.etiqueta}
              </span>
              <span className="chip">
                <Icon name="wallet" size={13} /> {plan.pago.canal}
              </span>
              <span className="chip">
                <Icon name="school" size={13} /> {plan.preparacion.etiqueta.split('·')[0]}
              </span>
              <span className={`chip chip--${fuente === 'api' ? 'online' : 'offline'}`}>
                <Icon name="cpu" size={13} />
                {fuente === 'api' ? 'Motor Python' : 'Motor offline'}
                {duracion ? ` · ${duracion} ms` : ''}
              </span>
            </div>
          </div>
          <div className="result-bar__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={onEditarPerfil}>
              <Icon name="edit" size={15} /> Editar perfil
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={onRerun}
              disabled={cargando}
            >
              {cargando ? <span className="spinner" /> : <Icon name="refresh" size={15} />}
              {cargando ? 'Recalculando…' : 'Nueva corrida'}
            </button>
          </div>
        </section>

        {vista === 'plan' ? (
          <div className="view view--plan">
            <SummaryCards resultado={resultado} />
            <Roadmap plan={plan} />
            <div className="plan-grid">
              <Checklist
                items={plan.checklist}
                estado={checklist}
                onToggle={onToggleChecklist}
                onReiniciar={onReiniciarChecklist}
              />
              <CostBreakdown plan={plan} />
            </div>
          </div>
        ) : null}

        {vista === 'evolucion' ? (
          <div className="view">
            <EvolutionPanel
              resultado={resultado}
              generacion={generacion}
              onGeneracion={onGeneracion}
              reproduciendo={reproduciendo}
              onPlay={onPlay}
              config={config}
              onConfigChange={onConfigChange}
              onRerun={onRerun}
              cargando={cargando}
            />
          </div>
        ) : null}

        {vista === 'inspector' ? (
          <div className="view">
            <Inspector
              resultado={resultado}
              generacion={generacion}
              onGeneracion={onGeneracion}
              seleccionado={seleccionado}
              onSeleccionar={onSeleccionar}
            />
          </div>
        ) : null}

        {vista === 'comparador' ? (
          <div className="view">
            <Comparator resultado={resultado} />
          </div>
        ) : null}

        {vista === 'metodologia' ? (
          <div className="view">
            <Methodology resultado={resultado} />
          </div>
        ) : null}
      </div>
    </main>
  )
}
