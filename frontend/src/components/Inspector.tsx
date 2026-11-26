import { useMemo } from 'react'
import { decodificar } from '../lib/engine'
import { GEN_COLORES, NOMBRES_GEN } from '../lib/knowledge'
import type { Individuo, Resultado } from '../lib/types'
import { Chromosome } from './Chromosome'
import { Icon } from './Icon'
import { RouletteWheel } from './RouletteWheel'

interface InspectorProps {
  resultado: Resultado
  generacion: number
  onGeneracion: (indice: number) => void
  seleccionado: string | null
  onSeleccionar: (cromosoma: string) => void
}

export function Inspector({
  resultado,
  generacion,
  onGeneracion,
  seleccionado,
  onSeleccionar,
}: InspectorProps) {
  const historial = resultado.historial
  const actual = historial[Math.min(generacion, historial.length - 1)]
  const poblacion = useMemo(
    () => [...actual.poblacion].sort((a, b) => b.fitness - a.fitness),
    [actual],
  )

  const individuo: Individuo =
    poblacion.find((ind) => ind.cromosoma === seleccionado) ?? poblacion[0]
  const genes = useMemo(() => decodificar(individuo.cromosoma), [individuo.cromosoma])
  const operacion = actual.operacion
  const totalRuleta = poblacion.reduce((acc, ind) => acc + ind.ruleta, 0)

  return (
    <section className="inspector">
      <div className="card inspector__main">
        <div className="section-head section-head--tight">
          <div>
            <span className="card__eyebrow">
              <Icon name="table" size={14} /> Inspector genético
            </span>
            <h2>Población de la generación {actual.generacion}</h2>
            <p>
              Cada fila es un plan candidato. Seleccione un cromosoma para decodificar sus seis genes.
            </p>
          </div>
          <div className="inspector__nav">
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => onGeneracion(Math.max(0, generacion - 1))}
              disabled={generacion === 0}
              aria-label="Generación anterior"
            >
              <Icon name="arrow-left" size={16} />
            </button>
            <span className="gen-chip">G{actual.generacion}</span>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => onGeneracion(Math.min(historial.length - 1, generacion + 1))}
              disabled={generacion === historial.length - 1}
              aria-label="Generación siguiente"
            >
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="pop-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Cromosoma</th>
                <th>Genes decodificados</th>
                <th className="num">f(I)</th>
                <th className="num">Ruleta</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {poblacion.map((ind, i) => {
                const d = decodificar(ind.cromosoma)
                const activo = ind.cromosoma === individuo.cromosoma
                return (
                  <tr
                    key={ind.cromosoma + i}
                    className={activo ? 'is-selected' : ''}
                    onClick={() => onSeleccionar(ind.cromosoma)}
                  >
                    <td>
                      <span className={`rank ${i === 0 ? 'rank--gold' : ''}`}>{i + 1}</span>
                    </td>
                    <td>
                      <Chromosome bits={ind.cromosoma} compacto />
                    </td>
                    <td>
                      <div className="gene-chips">
                        {[
                          d.secuencia.etiqueta,
                          d.sede.nombre.replace('SEGIP ', ''),
                          d.franja.etiqueta.split(' ')[0],
                          d.pago.canal,
                          d.preparacion.etiqueta.split('·')[0],
                          d.revision.etiqueta.split('·')[0],
                        ].map((texto, g) => (
                          <span
                            key={g}
                            className="gene-chip"
                            style={{ ['--gene-color' as string]: GEN_COLORES[g] }}
                            title={`${NOMBRES_GEN[g]}: ${texto}`}
                          >
                            {texto}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="num">
                      <strong>{ind.fitness.toFixed(1)}</strong>
                    </td>
                    <td className="num">
                      <span className="roulette-cell">
                        <i style={{ width: `${Math.min(100, (ind.ruleta / Math.max(1, totalRuleta)) * 100)}%` }} />
                        {ind.ruleta.toFixed(1)}%
                      </span>
                    </td>
                    <td>
                      <span className={`pill pill--sm ${ind.valido ? 'pill--ok' : 'pill--danger'}`}>
                        {ind.valido ? 'Válido' : `−${ind.penalizacion}`}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="inspector__side">
        <div className="card inspector__detail">
          <div className="inspector__detail-head">
            <div>
              <span className="card__eyebrow">Individuo seleccionado</span>
              <h3>
                f(I) = {individuo.fitness.toFixed(1)}
                <span className={`pill pill--sm ${individuo.valido ? 'pill--ok' : 'pill--danger'}`}>
                  {individuo.valido ? 'Válido' : 'Penalizado'}
                </span>
              </h3>
            </div>
          </div>

          <Chromosome bits={individuo.cromosoma} />

          <div className="gene-table">
            {genes.genes.map((gene, i) => (
              <div className="gene-row" key={gene.gen}>
                <span className="gene-row__num" style={{ background: GEN_COLORES[i] }}>
                  G{gene.gen}
                </span>
                <span className="gene-row__body">
                  <span className="gene-row__name">{gene.nombre}</span>
                  <span className="gene-row__value">{gene.etiqueta}</span>
                </span>
                <span className="gene-row__bits">
                  <code>{gene.bits}</code>
                  <em>{gene.valor}</em>
                </span>
              </div>
            ))}
          </div>

          <div className="detail-subscores">
            {(['C', 'T', 'E', 'A'] as const).map((clave) => (
              <span key={clave}>
                <em>{clave}</em>
                {individuo.subpuntajes[clave].toFixed(1)}
              </span>
            ))}
            {individuo.penalizacion > 0 ? (
              <span className="detail-subscores__pen">
                <em>P</em>−{individuo.penalizacion}
              </span>
            ) : null}
          </div>
        </div>

        <div className="card inspector__wheel">
          <span className="card__eyebrow">
            <Icon name="wheel" size={14} /> Rueda de la Ruleta
          </span>
          <p className="inspector__wheel-hint">
            El área de cada sector es proporcional a f(I). Así se eligen los padres en el modelo
            poblacional.
          </p>
          <RouletteWheel
            poblacion={poblacion}
            seleccionado={individuo.cromosoma}
            onSelect={onSeleccionar}
          />
        </div>

        {operacion ? (
          <div className="card inspector__op">
            <span className="card__eyebrow">
              <Icon name="layers" size={14} /> Cruce y mutación de la generación
            </span>

            <div className="op-block">
              <span className="op-block__label">
                Padres
                <em>
                  f(I) {operacion.fitness_padres[0].toFixed(1)} · {operacion.fitness_padres[1].toFixed(1)}
                </em>
              </span>
              <Chromosome bits={operacion.padre1} compacto />
              <Chromosome bits={operacion.padre2} compacto />
            </div>

            <div className="op-block">
              <span className="op-block__label">
                Cruce de un punto
                <em>{operacion.corte !== null ? `k = ${operacion.corte}` : 'no aplicado (p_c)'}</em>
              </span>
              {operacion.corte !== null ? (
                <div className="op-block__children">
                  <div>
                    <span>Hijo 1</span>
                    <Chromosome
                      bits={operacion.hijo1_base}
                      corte={operacion.corte}
                      colorear="hijo1"
                      mostrarCorte
                      compacto
                    />
                  </div>
                  <div>
                    <span>Hijo 2</span>
                    <Chromosome
                      bits={operacion.hijo2_base}
                      corte={operacion.corte}
                      colorear="hijo2"
                      mostrarCorte
                      compacto
                    />
                  </div>
                </div>
              ) : (
                <p className="op-block__empty">El cruce no se aplicó: los hijos conservan a los padres.</p>
              )}
            </div>

            <div className="op-block">
              <span className="op-block__label">
                Mutación bit a bit
                <em>
                  {operacion.mutaciones.length === 0
                    ? 'ningún bit alterado'
                    : `${operacion.mutaciones.length} bit(s) alterado(s)`}
                </em>
              </span>
              <div className="op-block__children">
                <div>
                  <span>Hijo 1 final</span>
                  <Chromosome
                    bits={operacion.hijo1}
                    mutaciones={operacion.mutaciones}
                    individuo={1}
                    compacto
                  />
                </div>
                <div>
                  <span>Hijo 2 final</span>
                  <Chromosome
                    bits={operacion.hijo2}
                    mutaciones={operacion.mutaciones}
                    individuo={2}
                    compacto
                  />
                </div>
              </div>
              {operacion.mutaciones.length > 0 ? (
                <ul className="mutation-list">
                  {operacion.mutaciones.map((m, i) => (
                    <li key={`${m.individuo}-${m.bit}-${i}`}>
                      <span className="mutation-list__bit">bit {m.bit}</span>
                      hijo {m.individuo}: <code>{m.antes}</code> → <code>{m.despues}</code>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="op-block__fit">
              <span>
                Hijos evaluados
                <strong>
                  {operacion.fitness_hijos[0].toFixed(1)} · {operacion.fitness_hijos[1].toFixed(1)}
                </strong>
              </span>
            </div>
          </div>
        ) : (
          <div className="card inspector__op inspector__op--empty">
            <Icon name="info" size={18} />
            <p>
              La generación 0 no tiene operación genética previa. Avance una generación para ver el
              cruce, el punto k y los bits mutados.
            </p>
          </div>
        )}
      </aside>
    </section>
  )
}
