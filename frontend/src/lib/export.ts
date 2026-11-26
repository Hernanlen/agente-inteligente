import { descargar, fechaCorta } from './format'
import type { ConfigGA, Perfil, Resultado } from './types'

function nombreBase(resultado: Resultado): string {
  return `plan-segip-${resultado.plan.categoria.id}-${fechaCorta()}`
}

export function exportarJSON(
  resultado: Resultado,
  perfil: Perfil,
  config: ConfigGA,
  checklist: Record<string, boolean>,
): void {
  const contenido = JSON.stringify(
    {
      generado: new Date().toISOString(),
      aplicacion: 'SEGIP-AI · Planificador Evolutivo',
      perfil,
      config,
      checklist,
      resultado,
    },
    null,
    2,
  )
  descargar(`${nombreBase(resultado)}.json`, contenido, 'application/json')
}

export function exportarCSV(resultado: Resultado): void {
  const fijo = new Map(
    resultado.comparacion.estado_fijo.generaciones.map((g) => [g.generacion, g]),
  )
  const poblacional = new Map(
    resultado.comparacion.poblacional.generaciones.map((g) => [g.generacion, g]),
  )
  const lineas = [
    'generacion,max_modelo_actual,promedio_modelo_actual,min_modelo_actual,max_estado_fijo,promedio_estado_fijo,max_poblacional,promedio_poblacional',
  ]
  for (const h of resultado.historial) {
    const f = fijo.get(h.generacion)
    const p = poblacional.get(h.generacion)
    lineas.push(
      [
        h.generacion,
        h.max,
        h.promedio,
        h.min,
        f?.max ?? '',
        f?.promedio ?? '',
        p?.max ?? '',
        p?.promedio ?? '',
      ].join(','),
    )
  }
  descargar(`${nombreBase(resultado)}-convergencia.csv`, lineas.join('\n'), 'text/csv')
}

export function exportarMarkdown(
  resultado: Resultado,
  checklist: Record<string, boolean>,
): void {
  const plan = resultado.plan
  const mejor = resultado.mejor
  const lineas: string[] = []
  lineas.push('# Plan óptimo — Agente SEGIP-SEGELIC')
  lineas.push('')
  lineas.push(
    `**Postulante:** ${plan.perfil.nombre || 'Sin nombre'} · ${plan.perfil.edad} años · ${plan.perfil.zona}`,
  )
  lineas.push(
    `**Categoría:** ${plan.categoria.nombre} (${plan.categoria.id}) · **Prioridad:** ${plan.perfil.prioridad}`,
  )
  lineas.push('')
  lineas.push('## Resultado del Algoritmo Genético')
  lineas.push('')
  lineas.push(`- Cromosoma óptimo: \`${mejor.cromosoma}\``)
  lineas.push(`- Idoneidad f(I): **${mejor.fitness} / 100**`)
  lineas.push(`- Modelo de sustitución: ${resultado.modelo}`)
  lineas.push(`- Generaciones: ${resultado.historial.length - 1}`)
  lineas.push(
    `- Subpuntajes: C=${mejor.subpuntajes.C} · T=${mejor.subpuntajes.T} · E=${mejor.subpuntajes.E} · A=${mejor.subpuntajes.A} · Penalización=${mejor.penalizacion}`,
  )
  lineas.push('')
  lineas.push('## Hoja de ruta')
  lineas.push('')
  lineas.push('| # | Paso | Institución / lugar | Duración | Costo | Estado |')
  lineas.push('|---|------|---------------------|----------|-------|--------|')
  for (const paso of plan.pasos) {
    lineas.push(
      `| ${paso.orden} | ${paso.titulo} | ${paso.institucion} — ${paso.lugar} | ${paso.duracion_horas} h | ${paso.costo} Bs | ${paso.estado} |`,
    )
  }
  lineas.push('')
  lineas.push(
    `**Tiempo total estimado:** ${plan.tiempo_total_horas} h · **Días estimados:** ${plan.dias_estimados} · **Costo total:** ${plan.costo_total} Bs`,
  )
  lineas.push('')
  lineas.push('### Desglose de costos')
  lineas.push('')
  for (const item of plan.costo_desglose) {
    lineas.push(`- ${item.concepto}: ${item.monto} Bs`)
  }
  lineas.push('')
  lineas.push('### Checklist documental')
  lineas.push('')
  for (const item of plan.checklist) {
    const marcado = checklist[item.id] ?? item.listo
    lineas.push(`- [${marcado ? 'x' : ' '}] ${item.documento}`)
  }
  lineas.push('')
  lineas.push('## Convergencia')
  lineas.push('')
  lineas.push('| Generación | Máx | Promedio | Mín | Diversidad |')
  lineas.push('|---:|---:|---:|---:|---:|')
  for (const h of resultado.historial) {
    lineas.push(`| ${h.generacion} | ${h.max} | ${h.promedio} | ${h.min} | ${h.diversidad} |`)
  }
  lineas.push('')
  lineas.push(`> ${plan.nota}`)
  descargar(`${nombreBase(resultado)}.md`, `${lineas.join('\n')}\n`, 'text/markdown')
}

export function imprimir(): void {
  window.print()
}
