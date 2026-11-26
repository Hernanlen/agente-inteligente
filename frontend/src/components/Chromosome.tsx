import { GEN_COLORES } from '../lib/knowledge'
import type { Mutacion } from '../lib/types'

interface ChromosomeProps {
  bits: string
  corte?: number | null
  mutaciones?: Mutacion[]
  individuo?: 1 | 2
  colorear?: 'hijo1' | 'hijo2'
  compacto?: boolean
  mostrarCorte?: boolean
}

export function Chromosome({
  bits,
  corte = null,
  mutaciones = [],
  individuo,
  colorear,
  compacto = false,
  mostrarCorte = false,
}: ChromosomeProps) {
  const mutados = new Set(
    mutaciones.filter((m) => (individuo ? m.individuo === individuo : true)).map((m) => m.bit),
  )

  return (
    <div className={`chromosome ${compacto ? 'chromosome--compact' : ''}`} aria-label={`Cromosoma ${bits}`}>
      {Array.from({ length: 6 }).map((_, gen) => {
        const inicio = gen * 2
        return (
          <span
            className="bit-group"
            key={gen}
            style={{ ['--gene-color' as string]: GEN_COLORES[gen] }}
            title={`Gen ${gen + 1}`}
          >
            {[0, 1].map((offset) => {
              const indice = inicio + offset
              const bit = bits[indice]
              const esCorte = corte !== null && indice === corte - 1
              let clase = 'bit'
              if (mutados.has(indice + 1)) clase += ' bit--mut'
              if (colorear && corte !== null) {
                const izquierda = indice < corte
                const origenA = colorear === 'hijo1' ? izquierda : !izquierda
                clase += origenA ? ' bit--from-a' : ' bit--from-b'
              }
              const mutacion = mutaciones.find(
                (m) => m.bit === indice + 1 && (individuo ? m.individuo === individuo : true),
              )
              return (
                <span key={offset} className="bit-wrap">
                  <span
                    className={clase}
                    title={
                      mutacion
                        ? `Bit ${mutacion.bit} mutado: ${mutacion.antes} → ${mutacion.despues}`
                        : `Bit ${indice + 1}`
                    }
                  >
                    {bit}
                  </span>
                  {mostrarCorte && esCorte ? (
                    <span className="cut-flag" title={`Punto de corte k = ${corte}`}>
                      <span>k</span>
                    </span>
                  ) : null}
                </span>
              )
            })}
          </span>
        )
      })}
    </div>
  )
}
