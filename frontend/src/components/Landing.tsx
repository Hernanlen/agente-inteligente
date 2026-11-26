import { HORARIO_CORTO } from '../lib/knowledge'
import type { ConfigGA, Perfil, Validacion } from '../lib/types'
import { Icon, type IconName } from './Icon'
import { ProfileForm } from './ProfileForm'

interface LandingProps {
  perfil: Perfil
  onChange: (perfil: Perfil) => void
  config: ConfigGA
  onConfigChange: (config: ConfigGA) => void
  validacion: Validacion
  onSubmit: () => void
  cargando: boolean
  onEjemplo: () => void
  fuente: 'api' | 'offline' | 'detectando'
}

const PASOS: Array<{ icono: IconName; titulo: string; detalle: string }> = [
  {
    icono: 'shield',
    titulo: 'Pre-valida',
    detalle: 'C.I. vigente y edad mínima antes de gastar una sola generación.',
  },
  {
    icono: 'dna',
    titulo: 'Codifica',
    detalle: 'Seis decisiones del trámite se convierten en un cromosoma de 12 bits.',
  },
  {
    icono: 'refresh',
    titulo: 'Evoluciona',
    detalle: 'Ruleta, cruce puntual y mutación bit a bit durante G generaciones.',
  },
  {
    icono: 'route',
    titulo: 'Decodifica',
    detalle: 'El mejor plan se convierte en una hoja de ruta con costos y checklist.',
  },
]

const CARACTERISTICAS: Array<{ icono: IconName; titulo: string; detalle: string }> = [
  {
    icono: 'route',
    titulo: 'Hoja de ruta óptima',
    detalle: 'Secuencia, sede, franja, pago, tiempos y presupuesto en bolivianos.',
  },
  {
    icono: 'chart',
    titulo: 'Convergencia en vivo',
    detalle: 'Aptitud máxima, promedio y mínima generación por generación.',
  },
  {
    icono: 'table',
    titulo: 'Inspector genético',
    detalle: 'Cromosomas, genes decodificados, ruleta, cruce y mutación resaltada.',
  },
  {
    icono: 'compare',
    titulo: 'Comparador de modelos',
    detalle: 'Estado fijo frente a modelo poblacional con la misma semilla inicial.',
  },
]

export function Landing({
  perfil,
  onChange,
  config,
  onConfigChange,
  validacion,
  onSubmit,
  cargando,
  onEjemplo,
  fuente,
}: LandingProps) {
  return (
    <main className="landing">
      <div className="landing__glow" aria-hidden="true" />
      <div className="container hero">
        <section className="hero__copy">
          <span className="eyebrow">
            <span className="eyebrow__line" />
            UMSA · Inteligencia Artificial · Gestión II/2026
          </span>
          <h1>
            La ruta óptima para tu primera licencia, <em>calculada por evolución.</em>
          </h1>
          <p className="lead">
            Un agente basado en utilidad explora planes de trámite en La Paz y El Alto, descarta
            combinaciones inválidas y converge hacia la secuencia con mejor equilibrio entre
            cumplimiento, tiempo, costo y probabilidad de aprobación.
          </p>

          <div className="hero__badges">
            <span className="tag"><Icon name="dna" size={14} /> Cromosoma de 12 bits</span>
            <span className="tag"><Icon name="wheel" size={14} /> Rueda de la Ruleta</span>
            <span className="tag"><Icon name="layers" size={14} /> Cruce puntual</span>
            <span className="tag"><Icon name="activity" size={14} /> Mutación bit a bit</span>
          </div>

          <div className="hero__stats">
            <div className="hero__stat">
              <strong>4.096</strong>
              <span>planes posibles</span>
            </div>
            <div className="hero__stat">
              <strong>6</strong>
              <span>genes de decisión</span>
            </div>
            <div className="hero__stat">
              <strong>4</strong>
              <span>sedes SEGIP</span>
            </div>
            <div className="hero__stat">
              <strong>1</strong>
              <span>plan óptimo</span>
            </div>
          </div>

          <div className="hero__steps">
            {PASOS.map((paso, i) => (
              <div className="hero__step" key={paso.titulo}>
                <span className="hero__step-icon">
                  <Icon name={paso.icono} size={17} />
                </span>
                <div>
                  <strong>
                    <span className="hero__step-num">{String(i + 1).padStart(2, '0')}</span>
                    {paso.titulo}
                  </strong>
                  <p>{paso.detalle}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="hero__note">
            <Icon name="info" size={14} />
            {fuente === 'offline'
              ? 'Sin backend detectado: el motor genético se ejecuta íntegramente en tu navegador.'
              : 'Diseño REAS, base de conocimiento SEGIP-SEGELIC y validación numérica del informe técnico.'}
          </p>

          <div className="hero__knowledge card">
            <div className="hero__knowledge-head">
              <span className="card__eyebrow">
                <Icon name="book" size={14} /> Base de conocimiento
              </span>
              <span className="mini-badge">SEGIP-SEGELIC</span>
            </div>
            <div className="hero__knowledge-grid">
              <div>
                <strong>4</strong>
                <span>
                  sedes modeladas
                  <br />
                  {HORARIO_CORTO}
                </span>
              </div>
              <div>
                <strong>80 / 225</strong>
                <span>
                  Bs de arancel
                  <br />
                  M-T / P-A
                </span>
              </div>
              <div>
                <strong>5</strong>
                <span>
                  requisitos
                  <br />
                  obligatorios
                </span>
              </div>
            </div>
            <p className="hero__knowledge-quote">
              «El algoritmo no programa la respuesta: descubre la mejor combinación entre 4.096
              planes posibles.»
            </p>
          </div>
        </section>

        <section className="hero__form" aria-label="Formulario del postulante">
          <ProfileForm
            perfil={perfil}
            onChange={onChange}
            config={config}
            onConfigChange={onConfigChange}
            validacion={validacion}
            onSubmit={onSubmit}
            cargando={cargando}
            onEjemplo={onEjemplo}
          />
        </section>
      </div>

      <div className="container">
        <section className="features">
          <div className="features__head">
            <span className="eyebrow">Salidas del agente</span>
            <h2>No es un formulario: es un laboratorio evolutivo.</h2>
            <p>
              Cada resultado se puede auditar. La misma corrida queda disponible para la defensa,
              la entrega y la impresión de evidencia.
            </p>
          </div>
          <div className="features__grid">
            {CARACTERISTICAS.map((item) => (
              <article className="feature card" key={item.titulo}>
                <span className="feature__icon">
                  <Icon name={item.icono} size={20} />
                </span>
                <h3>{item.titulo}</h3>
                <p>{item.detalle}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing__strip card">
          <div className="landing__strip-icon">
            <Icon name="cpu" size={22} />
          </div>
          <div>
            <strong>Funciona en el aula, con o sin internet.</strong>
            <p>
              La interfaz detecta el backend FastAPI; si no está disponible, usa el mismo motor
              genético compilado en TypeScript. El resultado es determinista para una semilla dada.
            </p>
          </div>
          <div className="landing__strip-meta">
            <span>Python · FastAPI</span>
            <span>React · TypeScript</span>
            <span>SVG sin dependencias</span>
          </div>
        </section>
      </div>
    </main>
  )
}
