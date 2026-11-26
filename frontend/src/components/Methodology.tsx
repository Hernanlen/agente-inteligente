import {
  CATEGORIAS,
  CATEGORIA_IDS,
  DISTANCIAS,
  FRANJAS,
  HORARIO_SEGIP,
  PRIORIDADES,
  PRIORIDAD_IDS,
  REQUISITOS,
  SEDES,
  SEDE_POR_GEN,
  ZONAS,
  ZONA_IDS,
} from '../lib/knowledge'
import type { Resultado } from '../lib/types'
import { Icon, type IconName } from './Icon'

interface MethodologyProps {
  resultado: Resultado | null
}

const FASES: Array<{ numero: string; titulo: string; detalle: string; icono: IconName }> = [
  {
    numero: 'Fase 1',
    titulo: 'Codificación y población inicial',
    detalle:
      'Cada plan se codifica en un cromosoma de 12 bits: 6 genes de 2 bits (4 alternativas por decisión). La población inicial de N individuos se genera con un PRNG determinista Mulberry32 a partir de la semilla.',
    icono: 'dna',
  },
  {
    numero: 'Fase 2',
    titulo: 'Evaluación de la idoneidad f(I)',
    detalle:
      'Se decodifica el cromosoma, se calculan tiempo y costo, y se combinan cuatro subpuntajes: cumplimiento C, tiempo T, economía E y probabilidad de aprobación A. Cada gen inválido resta 45 puntos.',
    icono: 'target',
  },
  {
    numero: 'Fase 3',
    titulo: 'Selección por Rueda de la Ruleta',
    detalle:
      'La probabilidad de selección es proporcional a f(I). El modelo de estado fijo cruza a los dos mejores; el poblacional sortea padres por ruleta. El cruce es de un punto con k entre 2 y 10 y probabilidad p_c.',
    icono: 'wheel',
  },
  {
    numero: 'Fase 4',
    titulo: 'Mutación y reemplazo',
    detalle:
      'Cada bit se invierte con probabilidad p_m. En estado fijo, dos hijos reemplazan a los dos peores individuos; en el modelo poblacional, reemplazan a sus padres. Se repite durante G generaciones.',
    icono: 'refresh',
  },
]

const REAS: Array<{ letra: string; nombre: string; detalle: string }> = [
  {
    letra: 'R',
    nombre: 'Rendimiento',
    detalle: 'Plan con mayor f(I): cumplimiento normativo, tiempo, costo y aprobación.',
  },
  {
    letra: 'E',
    nombre: 'Entorno',
    detalle: 'SEGIP-SEGELIC La Paz / El Alto, Banco Unión, centros médicos y autoescuelas.',
  },
  {
    letra: 'A',
    nombre: 'Actuadores',
    detalle: 'Hoja de ruta, checklist documental, presupuesto y advertencias de riesgo.',
  },
  {
    letra: 'S',
    nombre: 'Sensores',
    detalle: 'Edad, C.I., categoría, zona, requisitos ya cumplidos y prioridad del postulante.',
  },
]

const GENES = [
  { gen: 'Gen 1', nombre: 'Secuencia previa', valores: 'Directa / médico→autoescuela / autoescuela→médico / integral' },
  { gen: 'Gen 2', nombre: 'Sede SEGIP', valores: 'Norte / San Pedro / Irpavi / El Alto' },
  { gen: 'Gen 3', nombre: 'Franja horaria', valores: '07:00 / 09:00 / 11:00 / 13:00' },
  { gen: 'Gen 4', nombre: 'Modalidad de pago', valores: 'Ventanilla / kiosco / QR / sin pago (inválido)' },
  { gen: 'Gen 5', nombre: 'Preparación', valores: 'Curso mínimo / curso intensivo / curso integral / sin curso (inválido)' },
  { gen: 'Gen 6', nombre: 'Revisión documental', valores: 'Sin revisión / básica / estándar / integral' },
]

export function Methodology({ resultado }: MethodologyProps) {
  return (
    <section className="method">
      <div className="card method__hero">
        <div>
          <span className="card__eyebrow">
            <Icon name="book" size={14} /> Documentación del agente
          </span>
          <h2>Metodología: de la norma al cromosoma</h2>
          <p>
            El agente implementa el diseño REAS del informe «Diseño de un Agente Inteligente con
            Algoritmos Genéticos para Licencia de Conducir SEGIP Bolivia». La base de conocimiento
            traduce el procedimiento administrativo a datos operables y el motor genético busca la
            mejor combinación de decisiones.
          </p>
        </div>
        <div className="method__badges">
          <span>UMSA</span>
          <span>Inteligencia Artificial</span>
          <span>Gestión II/2026</span>
        </div>
      </div>

      <div className="method__reas">
        {REAS.map((item) => (
          <div className="card reas-card" key={item.letra}>
            <span className="reas-card__letter">{item.letra}</span>
            <strong>{item.nombre}</strong>
            <p>{item.detalle}</p>
          </div>
        ))}
      </div>

      <div className="method__block">
        <div className="section-head">
          <div>
            <span className="card__eyebrow">
              <Icon name="layers" size={14} /> Las cuatro fases
            </span>
            <h2>Ciclo evolutivo implementado</h2>
          </div>
        </div>
        <div className="phase-grid">
          {FASES.map((fase) => (
            <article className="card phase-card" key={fase.numero}>
              <span className="phase-card__icon">
                <Icon name={fase.icono} size={20} />
              </span>
              <span className="phase-card__num">{fase.numero}</span>
              <h3>{fase.titulo}</h3>
              <p>{fase.detalle}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="method__two">
        <div className="card method__genes">
          <span className="card__eyebrow">Codificación del cromosoma</span>
          <h3>12 bits · 6 genes · 4.096 planes</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Gen</th>
                  <th>Decisión</th>
                  <th>Alternativas (2 bits)</th>
                </tr>
              </thead>
              <tbody>
                {GENES.map((g) => (
                  <tr key={g.gen}>
                    <td>
                      <code>{g.gen}</code>
                    </td>
                    <td>{g.nombre}</td>
                    <td className="muted-cell">{g.valores}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card method__fitness">
          <span className="card__eyebrow">Función de idoneidad</span>
          <h3>
            f(I) = w<sub>C</sub>·C + w<sub>T</sub>·T + w<sub>E</sub>·E + w<sub>A</sub>·A − 45·k
          </h3>
          <p>
            Los subpuntajes se normalizan a [0, 100] y se redondean a un decimal antes de ponderar.
            <code>k</code> es el número de genes inválidos (Gen 1, Gen 4 o Gen 5).
          </p>
          <ul className="formula-list">
            <li>
              <strong>C</strong> cumplimiento: 100 si el plan es viable; penaliza secuencia directa,
              pago omitido y ausencia de autoescuela.
            </li>
            <li>
              <strong>T</strong> tiempo: 100 − (horas de gestión − mínimo) × 7.5.
            </li>
            <li>
              <strong>E</strong> economía: 100 − (costo − mínimo) × 0.06.
            </li>
            <li>
              <strong>A</strong> aprobación: 0.40·preparación + 0.35·revisión + 0.10·franja + 0.10·sede
              + 0.05·pago.
            </li>
          </ul>
          <div className="weights">
            {PRIORIDAD_IDS.map((id) => {
              const p = PRIORIDADES[id]
              return (
                <div className="weights__row" key={id}>
                  <span>{p.nombre}</span>
                  <div className="weights__bars">
                    {(['C', 'T', 'E', 'A'] as const).map((clave) => (
                      <span key={clave} title={`${clave}: ${Math.round(p.pesos[clave] * 100)}%`}>
                        <i style={{ width: `${p.pesos[clave] * 100}%` }} />
                      </span>
                    ))}
                  </div>
                  <em>
                    {Math.round(p.pesos.C * 100)}/{Math.round(p.pesos.T * 100)}/
                    {Math.round(p.pesos.E * 100)}/{Math.round(p.pesos.A * 100)}
                  </em>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="method__two">
        <div className="card">
          <span className="card__eyebrow">Base de conocimiento · sedes</span>
          <h3>Oficinas SEGIP consideradas</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sede</th>
                  <th>Dirección</th>
                  <th className="num">Espera base</th>
                  <th className="num">Calidad</th>
                </tr>
              </thead>
              <tbody>
                {SEDE_POR_GEN.map((id) => {
                  const sede = SEDES[id]
                  return (
                    <tr key={id}>
                      <td>
                        <strong>{sede.nombre}</strong>
                        <span className="muted-cell"> · {sede.ciudad}</span>
                      </td>
                      <td className="muted-cell">{sede.direccion}</td>
                      <td className="num">{sede.espera_base_min} min</td>
                      <td className="num">{sede.calidad}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="method__note">
            <Icon name="clock" size={13} /> Horario de atención: {HORARIO_SEGIP}. La espera efectiva se
            multiplica por el factor de congestión de la franja elegida.
          </p>
        </div>

        <div className="card">
          <span className="card__eyebrow">Base de conocimiento · aranceles</span>
          <h3>Categorías y costos</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cat.</th>
                  <th>Vehículo</th>
                  <th className="num">Edad</th>
                  <th className="num">Arancel</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIA_IDS.map((id) => {
                  const c = CATEGORIAS[id]
                  return (
                    <tr key={id}>
                      <td>
                        <span className="cat-badge">{id}</span>
                      </td>
                      <td>{c.tipo_vehiculo}</td>
                      <td className="num">{c.edad_minima}+</td>
                      <td className="num">
                        <strong>{c.arancel} Bs</strong>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <ul className="cost-facts">
            <li>Antecedentes 3 en 1: <strong>150 Bs</strong></li>
            <li>Certificado médico: <strong>50 Bs</strong></li>
            <li>Zonas modeladas: {ZONA_IDS.map((z) => ZONAS[z].nombre).join(' · ')}</li>
          </ul>
        </div>
      </div>

      <div className="method__two">
        <div className="card">
          <span className="card__eyebrow">Base de conocimiento · proximidad</span>
          <h3>Matriz de viaje zona → sede (min)</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zona de residencia</th>
                  {SEDE_POR_GEN.map((id) => (
                    <th className="num" key={id}>
                      {SEDES[id].nombre.replace('SEGIP ', '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ZONA_IDS.map((zona) => (
                  <tr key={zona}>
                    <td>{ZONAS[zona].nombre}</td>
                    {SEDE_POR_GEN.map((sede) => (
                      <td className="num" key={sede}>
                        {DISTANCIAS[zona][sede]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="method__note">
            <Icon name="route" size={13} /> El costo de viaje se calcula como 2 Bs + 1 Bs por cada 12
            minutos de recorrido.
          </p>
        </div>

        <div className="card">
          <span className="card__eyebrow">Base de conocimiento · franjas</span>
          <h3>Congestión y probabilidad base</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Franja</th>
                  <th>Horario</th>
                  <th className="num">Factor</th>
                  <th className="num">Aprobación</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(FRANJAS)
                  .sort((a, b) => a.codigo.localeCompare(b.codigo))
                  .map((franja) => (
                  <tr key={franja.codigo}>
                    <td>
                      <code>{franja.codigo}</code> {franja.nombre}
                    </td>
                    <td className="muted-cell">{franja.etiqueta}</td>
                    <td className="num">{franja.factor_congestion.toFixed(2)}×</td>
                    <td className="num">{franja.aprobacion}%</td>
                  </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p className="method__note">
            <Icon name="clock" size={13} /> La espera efectiva es la espera base de la sede
            multiplicada por el factor de la franja elegida.
          </p>
        </div>
      </div>

      <div className="card method__requirements">
        <div className="method__requirements-head">
          <div>
            <span className="card__eyebrow">Base de conocimiento · requisitos</span>
            <h3>Cinco requisitos obligatorios y reglas de precedencia</h3>
            <p>
              El pre-validador bloquea el trámite si falta un requisito habilitante. El resto se
              convierte en pasos de la hoja de ruta y afecta el tiempo y el costo del plan.
            </p>
          </div>
          <span className="mini-badge">Expediente</span>
        </div>

        <div className="requirements-grid">
          <ol className="req-list">
            <li>
              <span className="req-list__num">01</span>
              <div>
                <strong>Cédula de Identidad vigente</strong>
                <p>Original y fotocopia legible; es la regla habilitante de todo el trámite.</p>
              </div>
            </li>
            {REQUISITOS.map((requisito, i) => (
              <li key={requisito.id}>
                <span className="req-list__num">{String(i + 2).padStart(2, '0')}</span>
                <div>
                  <strong>{requisito.nombre}</strong>
                  <p>
                    {requisito.detalle}
                    {requisito.costo !== null ? ` Costo referencial: ${requisito.costo} Bs.` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="precedence">
            <span className="card__eyebrow">Reglas de precedencia</span>
            <ul>
              <li>
                <Icon name="check" size={13} /> C.I. vigente antes de cualquier otro requisito.
              </li>
              <li>
                <Icon name="check" size={13} /> Certificado médico y autoescuela integran el
                expediente; su orden relativo es una decisión del cromosoma.
              </li>
              <li>
                <Icon name="check" size={13} /> Antecedentes 3 en 1 y arancel deben estar listos
                antes de la presentación en SEGIP.
              </li>
              <li>
                <Icon name="check" size={13} /> La revisión documental se ejecuta antes de la
                ventanilla para evitar observaciones.
              </li>
              <li>
                <Icon name="check" size={13} /> La omisión del pago o del certificado de autoescuela
                invalida el plan y activa la penalización de 45 puntos.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card method__stack">
        <div>
          <span className="card__eyebrow">Arquitectura y despliegue</span>
          <h3>Dos motores, un mismo resultado</h3>
          <p>
            El backend FastAPI ejecuta el motor canónico en Python. El frontend React incluye un
            espejo en TypeScript que se activa automáticamente si la API no responde. Ambos usan el
            mismo PRNG Mulberry32 y una aritmética en décimas para garantizar paridad determinista,
            verificada con una prueba de integración.
          </p>
        </div>
        <div className="stack-grid">
          <span><strong>Frontend</strong> React 19 · TypeScript · Vite</span>
          <span><strong>Backend</strong> Python 3 · FastAPI · Pydantic</span>
          <span><strong>Gráficas</strong> SVG nativo, sin dependencias</span>
          <span><strong>Offline</strong> build single-file para GitHub Pages</span>
        </div>
      </div>

      {resultado ? (
        <div className="card method__run">
          <span className="card__eyebrow">Corrida actual</span>
          <div className="method__run-grid">
            <div>
              <span>Modelo</span>
              <strong>{resultado.modelo === 'estado_fijo' ? 'Estado fijo' : 'Poblacional'}</strong>
            </div>
            <div>
              <span>Población</span>
              <strong>{resultado.config.poblacion}</strong>
            </div>
            <div>
              <span>Generaciones</span>
              <strong>{resultado.config.generaciones}</strong>
            </div>
            <div>
              <span>p_c / p_m</span>
              <strong>
                {resultado.config.pc.toFixed(2)} / {resultado.config.pm.toFixed(2)}
              </strong>
            </div>
            <div>
              <span>Semilla</span>
              <strong>{resultado.config.semilla}</strong>
            </div>
            <div>
              <span>Evaluaciones</span>
              <strong>{resultado.evaluaciones}</strong>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
