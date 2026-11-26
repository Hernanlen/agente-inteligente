import {
  CATEGORIAS,
  DISTANCIAS,
  FRANJAS,
  HORAS_ANTECEDENTES,
  HORAS_MEDICO,
  HORAS_SEGIP,
  HORAS_VIAJE_LOCAL,
  PAGOS,
  PREPARACION,
  PRIORIDADES,
  REVISION,
  SECUENCIAS,
  SEDES,
  SEDE_POR_GEN,
  bin2,
  costoViajeSede,
} from './knowledge'
import type {
  Categoria,
  Comparacion,
  ConfigGA,
  Franja,
  Gene,
  Generacion,
  Individuo,
  ModeloId,
  Operacion,
  Pago,
  Perfil,
  Pesos,
  Preparacion,
  Revision,
  Secuencia,
  Sede,
  SedeId,
  Subpuntajes,
} from './types'

export const BITS = 12
export const GENES: Array<[number, number]> = [
  [0, 2],
  [2, 4],
  [4, 6],
  [6, 8],
  [8, 10],
  [10, 12],
]
export const MASCARA = (1 << BITS) - 1

export function clamp(valor: number, minimo: number, maximo: number): number {
  return Math.max(minimo, Math.min(maximo, valor))
}

export function r1(valor: number): number {
  return Math.floor(valor * 10 + 0.5) / 10
}

/** PRNG determinista idéntico al Mulberry32 de Python. */
export class Mulberry32 {
  private estado: number

  constructor(semilla: number) {
    this.estado = semilla >>> 0
  }

  siguiente(): number {
    this.estado = (this.estado + 0x6d2b79f5) >>> 0
    let t = this.estado
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0
    t = (t ^ (t + Math.imul(t ^ (t >>> 7), t | 61))) >>> 0
    t = (t ^ (t >>> 14)) >>> 0
    return t / 4294967296
  }

  entero(limite: number): number {
    return Math.floor(this.siguiente() * limite)
  }
}

export function bitsDe(cromosoma: number): string {
  return (cromosoma & MASCARA).toString(2).padStart(BITS, '0')
}

export function valorDe(bits: string, indiceGen: number): number {
  const [inicio, fin] = GENES[indiceGen]
  return parseInt(bits.slice(inicio, fin), 2)
}

export interface Decodificado {
  g1: number
  g2: number
  g3: number
  g4: number
  g5: number
  g6: number
  secuencia: Secuencia
  sede_id: SedeId
  sede: Sede
  franja: Franja
  pago: Pago
  preparacion: Preparacion
  revision: Revision
  genes: Gene[]
}

export function decodificar(bits: string): Decodificado {
  const g1 = valorDe(bits, 0)
  const g2 = valorDe(bits, 1)
  const g3 = valorDe(bits, 2)
  const g4 = valorDe(bits, 3)
  const g5 = valorDe(bits, 4)
  const g6 = valorDe(bits, 5)

  const secuencia = SECUENCIAS[bin2(g1)]
  const sede_id = SEDE_POR_GEN[g2]
  const sede = SEDES[sede_id]
  const franja = FRANJAS[bin2(g3)]
  const pago = PAGOS[bin2(g4)]
  const preparacion = PREPARACION[bin2(g5)]
  const revision = REVISION[bin2(g6)]

  return {
    g1,
    g2,
    g3,
    g4,
    g5,
    g6,
    secuencia,
    sede_id,
    sede,
    franja,
    pago,
    preparacion,
    revision,
    genes: [
      { gen: 1, nombre: 'Secuencia previa', bits: bits.slice(0, 2), valor: g1, etiqueta: secuencia.etiqueta },
      {
        gen: 2,
        nombre: 'Sede SEGIP',
        bits: bits.slice(2, 4),
        valor: g2,
        etiqueta: `${sede.nombre} — ${sede.direccion}`,
      },
      { gen: 3, nombre: 'Franja horaria', bits: bits.slice(4, 6), valor: g3, etiqueta: franja.etiqueta },
      { gen: 4, nombre: 'Modalidad de pago', bits: bits.slice(6, 8), valor: g4, etiqueta: pago.etiqueta },
      {
        gen: 5,
        nombre: 'Preparación de conducción',
        bits: bits.slice(8, 10),
        valor: g5,
        etiqueta: preparacion.etiqueta,
      },
      {
        gen: 6,
        nombre: 'Revisión documental',
        bits: bits.slice(10, 12),
        valor: g6,
        etiqueta: revision.etiqueta,
      },
    ],
  }
}

export interface Metricas {
  horas: number
  horas_gestion: number
  dias: number
  costo: number
  costo_transporte: number
  espera_sede_min: number
  viaje_sede_min: number
  desglose: Array<{ concepto: string; monto: number }>
}

export function metricas(perfil: Perfil, genes: Decodificado): Metricas {
  const req = perfil.requisitos
  const categoria = CATEGORIAS[perfil.categoria]
  const sede = genes.sede
  const franja = genes.franja
  const pago = genes.pago
  const prep = genes.preparacion
  const rev = genes.revision
  const zona = perfil.zona

  const pendMedico = !req.medico
  const pendAuto = !req.autoescuela
  const pendAnte = !req.antecedentes
  const pendBanco = !req.deposito

  const esperaSede = sede.espera_base_min * franja.factor_congestion
  const minutosViajeSede = DISTANCIAS[zona][sede.id]

  let horas = 0
  let viajesLocales = 0
  if (pendMedico) {
    horas += HORAS_MEDICO + HORAS_VIAJE_LOCAL
    viajesLocales += 2
  }
  if (pendAuto) {
    horas += prep.horas
    viajesLocales += 2
  }
  if (pendAnte) {
    horas += HORAS_ANTECEDENTES + HORAS_VIAJE_LOCAL
    viajesLocales += 2
  }
  if (pendBanco) {
    if (genes.g4 === 2) {
      horas += pago.espera_min / 60
    } else {
      horas += pago.espera_min / 60 + HORAS_VIAJE_LOCAL
      viajesLocales += 2
    }
  }
  horas += rev.horas
  horas += HORAS_SEGIP + esperaSede / 60 + (2 * minutosViajeSede) / 60

  const horasFormacion = pendAuto && prep.valido ? prep.horas : 0
  const horasGestion = horas - horasFormacion

  let dias = genes.secuencia.dias
  if (req.medico) dias -= 1
  if (req.autoescuela) dias -= 2
  if (req.antecedentes) dias -= 1
  if (req.deposito) dias -= 1
  dias = Math.max(1, dias)

  const costoArancel = pendBanco ? categoria.arancel : 0
  const costoAntecedentes = pendAnte ? 150 : 0
  const costoMedico = pendMedico ? 50 : 0
  const costoAutoescuela = pendAuto && prep.valido ? prep.costo : 0
  const costoRevision = rev.costo

  let costoTransporte = viajesLocales * 4
  costoTransporte += 2 * costoViajeSede(zona, sede.id)

  const costoTotal =
    costoArancel +
    costoAntecedentes +
    costoMedico +
    costoAutoescuela +
    costoRevision +
    costoTransporte

  return {
    horas,
    horas_gestion: horasGestion,
    dias,
    costo: costoTotal,
    costo_transporte: costoTransporte,
    espera_sede_min: esperaSede,
    viaje_sede_min: minutosViajeSede,
    desglose: [
      { concepto: 'Arancel SEGIP', monto: costoArancel },
      { concepto: 'Antecedentes policiales', monto: costoAntecedentes },
      { concepto: 'Certificado médico', monto: costoMedico },
      { concepto: 'Autoescuela', monto: costoAutoescuela },
      { concepto: 'Revisión y copias', monto: costoRevision },
      { concepto: 'Transporte', monto: costoTransporte },
    ],
  }
}

export interface Contexto {
  perfil: Perfil
  categoria: Categoria
  pesos: Pesos
  min_horas: number
  max_horas: number
  min_costo: number
  max_costo: number
}

export function crearContexto(perfil: Perfil): Contexto {
  const horasValidas: number[] = []
  const costosValidos: number[] = []

  for (let cromosoma = 0; cromosoma < 1 << BITS; cromosoma += 1) {
    const genes = decodificar(bitsDe(cromosoma))
    if (!genes.secuencia.valido || !genes.pago.valido || !genes.preparacion.valido) continue
    const m = metricas(perfil, genes)
    horasValidas.push(m.horas_gestion)
    costosValidos.push(m.costo)
  }

  return {
    perfil,
    categoria: CATEGORIAS[perfil.categoria],
    pesos: PRIORIDADES[perfil.prioridad].pesos,
    min_horas: Math.min(...horasValidas),
    max_horas: Math.max(...horasValidas),
    min_costo: Math.min(...costosValidos),
    max_costo: Math.max(...costosValidos),
  }
}

export function evaluar(ctx: Contexto, cromosoma: number | string): Individuo {
  const bits = typeof cromosoma === 'number' ? bitsDe(cromosoma) : cromosoma
  const genes = decodificar(bits)
  const perfil = ctx.perfil
  const req = perfil.requisitos

  const invalidos: string[] = []
  if (!genes.secuencia.valido) invalidos.push('Gen 1: presentación directa sin requisitos')
  if (!genes.pago.valido) invalidos.push('Gen 4: omisión del pago de arancel')
  if (!genes.preparacion.valido) invalidos.push('Gen 5: ausencia de certificación de autoescuela')
  const penalizacion = 45 * invalidos.length

  const m = metricas(perfil, genes)

  let c = 100
  if (!genes.secuencia.valido) c = 10
  if (!genes.pago.valido) c -= 30
  if (!genes.preparacion.valido) c -= 30
  if (ctx.categoria.edad_minima > perfil.edad) c -= 40
  c = clamp(c, 0, 100)

  const t = clamp(100 - (m.horas_gestion - ctx.min_horas) * 7.5, 0, 100)
  const e = clamp(100 - (m.costo - ctx.min_costo) * 0.06, 0, 100)

  const aprobPrep = req.autoescuela ? 92 : genes.preparacion.aprobacion
  let factorPago: number
  if (req.deposito) factorPago = 90
  else if (genes.g4 === 2) factorPago = 100
  else if (genes.g4 === 1) factorPago = 85
  else if (genes.g4 === 0) factorPago = 75
  else factorPago = 20

  const a = clamp(
    0.4 * aprobPrep +
      0.35 * genes.revision.aprobacion +
      0.1 * genes.franja.aprobacion +
      0.1 * genes.sede.calidad +
      0.05 * factorPago,
    0,
    100,
  )

  // Aritmética entera en décimas para paridad exacta con Python.
  const c10 = Math.round(c * 10)
  const t10 = clamp(Math.floor(t * 10 + 0.5), 0, 1000)
  const e10 = clamp(Math.floor(e * 10 + 0.5), 0, 1000)
  const a100 =
    40 * aprobPrep +
    35 * genes.revision.aprobacion +
    10 * genes.franja.aprobacion +
    10 * genes.sede.calidad +
    5 * factorPago
  const a10 = clamp(Math.floor((a100 + 5) / 10), 0, 1000)

  const w = ctx.pesos
  const wInt = {
    C: Math.round(w.C * 100),
    T: Math.round(w.T * 100),
    E: Math.round(w.E * 100),
    A: Math.round(w.A * 100),
  }
  const bruto =
    wInt.C * c10 + wInt.T * t10 + wInt.E * e10 + wInt.A * a10 - Math.round(penalizacion) * 1000
  const fitnessDecimas = clamp(Math.floor((bruto + 50) / 100), 10, 1000)
  const subpuntajes: Subpuntajes = { C: c10 / 10, T: t10 / 10, E: e10 / 10, A: a10 / 10 }

  return {
    cromosoma: bits,
    genes: genes.genes,
    fitness: fitnessDecimas / 10,
    subpuntajes,
    penalizacion,
    valido: invalidos.length === 0,
    invalidos,
    ruleta: 0,
  }
}

export function compactar(individuo: Individuo): Individuo {
  return {
    cromosoma: individuo.cromosoma,
    fitness: individuo.fitness,
    subpuntajes: individuo.subpuntajes,
    penalizacion: individuo.penalizacion,
    valido: individuo.valido,
    ruleta: individuo.ruleta,
  }
}

export function seleccionarRuleta(poblacion: Individuo[], rng: Mulberry32): Individuo {
  const total = poblacion.reduce((acc, ind) => acc + Math.round(ind.fitness * 10), 0)
  if (total <= 0) return poblacion[rng.entero(poblacion.length)]
  const objetivo = rng.siguiente() * total
  let acumulado = 0
  for (const ind of poblacion) {
    acumulado += Math.round(ind.fitness * 10)
    if (objetivo <= acumulado) return ind
  }
  return poblacion[poblacion.length - 1]
}

export function reproducir(
  padre1: Individuo,
  padre2: Individuo,
  cfg: ConfigGA,
  rng: Mulberry32,
): Operacion {
  const s1 = padre1.cromosoma
  const s2 = padre2.cromosoma
  let corte: number | null = null
  let hijo1Base: string
  let hijo2Base: string

  if (rng.siguiente() < cfg.pc) {
    corte = 2 + rng.entero(9)
    hijo1Base = s1.slice(0, corte) + s2.slice(corte)
    hijo2Base = s2.slice(0, corte) + s1.slice(corte)
  } else {
    hijo1Base = s1
    hijo2Base = s2
  }

  const mutar = (cadena: string, numeroIndividuo: number) => {
    const bits = cadena.split('')
    const eventos: Operacion['mutaciones'] = []
    for (let i = 0; i < BITS; i += 1) {
      if (rng.siguiente() < cfg.pm) {
        const antes = bits[i]
        bits[i] = antes === '0' ? '1' : '0'
        eventos.push({ individuo: numeroIndividuo, bit: i + 1, antes, despues: bits[i] })
      }
    }
    return { cadena: bits.join(''), eventos }
  }

  const m1 = mutar(hijo1Base, 1)
  const m2 = mutar(hijo2Base, 2)

  return {
    padre1: s1,
    padre2: s2,
    corte,
    hijo1_base: hijo1Base,
    hijo2_base: hijo2Base,
    hijo1: m1.cadena,
    hijo2: m2.cadena,
    mutaciones: [...m1.eventos, ...m2.eventos],
    fitness_padres: [padre1.fitness, padre2.fitness],
    fitness_hijos: [0, 0],
  }
}

function ordenarPoblacion(poblacion: Individuo[]): Individuo[] {
  return [...poblacion].sort((a, b) => b.fitness - a.fitness)
}

function estadisticas(poblacion: Individuo[]) {
  const aptitudes = poblacion.map((ind) => Math.round(ind.fitness * 10))
  return {
    max: Math.max(...aptitudes) / 10,
    promedio: r1(aptitudes.reduce((a, b) => a + b, 0) / (10 * aptitudes.length)),
    min: Math.min(...aptitudes) / 10,
    diversidad: new Set(poblacion.map((ind) => ind.cromosoma)).size,
  }
}

function asignarRuleta(poblacion: Individuo[]): void {
  const total = poblacion.reduce((acc, ind) => acc + Math.round(ind.fitness * 10), 0)
  for (const ind of poblacion) {
    ind.ruleta = total > 0 ? r1((Math.round(ind.fitness * 10) / total) * 1000) / 10 : 0
  }
}

function instantanea(
  generacion: number,
  poblacion: Individuo[],
  operacion: Operacion | null,
): Generacion {
  const stats = estadisticas(poblacion)
  return {
    generacion,
    max: stats.max,
    promedio: stats.promedio,
    min: stats.min,
    diversidad: stats.diversidad,
    poblacion: poblacion.map(compactar),
    operacion,
  }
}

function nuevaPoblacion(n: number, rng: Mulberry32): number[] {
  return Array.from({ length: n }, () => rng.entero(1 << BITS))
}

function mejorPor<T>(items: T[], valor: (item: T) => number): T {
  let mejor = items[0]
  let mejorValor = valor(mejor)
  for (const item of items) {
    const v = valor(item)
    if (v > mejorValor) {
      mejor = item
      mejorValor = v
    }
  }
  return mejor
}

export interface SalidaModelo {
  modelo: ModeloId
  mejor: Individuo
  historial: Generacion[]
  evaluaciones: number
  config: ConfigGA
}

export function ejecutarModelo(
  perfil: Perfil,
  cfg: ConfigGA,
  modelo: ModeloId,
  cromosomasIniciales: number[],
): SalidaModelo {
  const ctx = crearContexto(perfil)
  const rng = new Mulberry32(cfg.semilla + 1)
  let poblacion = cromosomasIniciales.map((c) => evaluar(ctx, c))
  asignarRuleta(poblacion)
  let evaluaciones = poblacion.length

  let mejorGlobal = mejorPor(poblacion, (ind) => ind.fitness)
  const historial: Generacion[] = [instantanea(0, poblacion, null)]

  for (let generacion = 1; generacion <= cfg.generaciones; generacion += 1) {
    let operacion: Operacion | null = null

    if (modelo === 'estado_fijo') {
      const ordenados = ordenarPoblacion(poblacion)
      const padre1 = ordenados[0]
      const padre2 = ordenados[1]
      const op = reproducir(padre1, padre2, cfg, rng)
      const hijo1 = evaluar(ctx, op.hijo1)
      const hijo2 = evaluar(ctx, op.hijo2)
      evaluaciones += 2

      const peores = [...poblacion].sort((a, b) => a.fitness - b.fitness).slice(0, 2)
      poblacion = poblacion.filter((ind) => !peores.includes(ind))
      poblacion.push(hijo1, hijo2)

      op.fitness_hijos = [hijo1.fitness, hijo2.fitness]
      operacion = op
    } else {
      const nuevos: Individuo[] = []
      const operaciones: Operacion[] = []
      const n = poblacion.length

      for (let i = 0; i < Math.floor(n / 2); i += 1) {
        const padre1 = seleccionarRuleta(poblacion, rng)
        const padre2 = seleccionarRuleta(poblacion, rng)
        const op = reproducir(padre1, padre2, cfg, rng)
        const hijo1 = evaluar(ctx, op.hijo1)
        const hijo2 = evaluar(ctx, op.hijo2)
        evaluaciones += 2
        op.fitness_hijos = [hijo1.fitness, hijo2.fitness]
        operaciones.push(op)
        nuevos.push(hijo1, hijo2)
      }

      if (n % 2 === 1) {
        nuevos.push(seleccionarRuleta(poblacion, rng))
      }

      poblacion = nuevos.slice(0, n)
      operacion = mejorPor(operaciones, (op) => Math.max(...op.fitness_hijos))
    }

    asignarRuleta(poblacion)
    historial.push(instantanea(generacion, poblacion, operacion))

    const mejorGen = mejorPor(poblacion, (ind) => ind.fitness)
    if (mejorGen.fitness > mejorGlobal.fitness) mejorGlobal = mejorGen
  }

  return {
    modelo,
    mejor: mejorGlobal,
    historial,
    evaluaciones,
    config: cfg,
  }
}

export function resumenHistorial(historial: Generacion[]) {
  return {
    generaciones: historial.map((h) => ({
      generacion: h.generacion,
      max: h.max,
      promedio: h.promedio,
      min: h.min,
      diversidad: h.diversidad,
    })),
    mejor: historial[historial.length - 1].max,
    promedio_final: historial[historial.length - 1].promedio,
  }
}

export interface SalidaOptimizacion {
  principal: SalidaModelo
  comparacion: Comparacion
  cromosomas_iniciales: string[]
}

export function optimizarLocal(perfil: Perfil, cfg: ConfigGA): SalidaOptimizacion {
  const rngInicial = new Mulberry32(cfg.semilla)
  const iniciales = nuevaPoblacion(cfg.poblacion, rngInicial)

  const principal = ejecutarModelo(perfil, cfg, cfg.modelo, iniciales)
  const otroModelo: ModeloId = cfg.modelo === 'estado_fijo' ? 'poblacional' : 'estado_fijo'
  const comparativo = ejecutarModelo(perfil, cfg, otroModelo, iniciales)

  return {
    principal,
    comparacion: {
      estado_fijo: resumenHistorial(
        cfg.modelo === 'estado_fijo' ? principal.historial : comparativo.historial,
      ),
      poblacional: resumenHistorial(
        cfg.modelo === 'poblacional' ? principal.historial : comparativo.historial,
      ),
      semilla: cfg.semilla,
    },
    cromosomas_iniciales: iniciales.map(bitsDe),
  }
}
