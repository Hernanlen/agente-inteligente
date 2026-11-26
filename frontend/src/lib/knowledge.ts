import datos from './catalogo.json'
import type {
  Catalogo,
  CategoriaId,
  PrioridadId,
  SedeId,
  ZonaId,
} from './types'

/**
 * Catálogo generado desde `backend/app/knowledge.py` por
 * `backend/scripts/exportar_catalogo.py`. Mantener una sola fuente de verdad
 * evita que el modo offline y la API se desincronicen.
 */
export const CATALOGO = datos as unknown as Catalogo

export const CATEGORIAS = CATALOGO.categorias
export const SEDES = CATALOGO.sedes
export const ZONAS = CATALOGO.zonas
export const DISTANCIAS = CATALOGO.distancias
export const FRANJAS = CATALOGO.franjas
export const PAGOS = CATALOGO.pagos
export const PREPARACION = CATALOGO.preparacion
export const REVISION = CATALOGO.revision
export const SECUENCIAS = CATALOGO.secuencias
export const PRIORIDADES = CATALOGO.prioridades
export const REQUISITOS = CATALOGO.requisitos

/** Horario oficial de atención, definido una sola vez en la base de conocimiento. */
export const HORARIO_SEGIP = CATALOGO.horario_segip
export const HORARIO_CORTO = HORARIO_SEGIP.replace(/\s*\(.*\)$/, '')

export const CATEGORIA_IDS: CategoriaId[] = ['M', 'P', 'T', 'A']
export const ZONA_IDS: ZonaId[] = ['centro_norte', 'san_pedro', 'zona_sur', 'el_alto']
export const PRIORIDAD_IDS: PrioridadId[] = ['equilibrado', 'tiempo', 'costo', 'aprobacion']
export const SEDE_POR_GEN: SedeId[] = ['norte', 'san_pedro', 'irpavi', 'el_alto']

export const NOMBRES_GEN = [
  'Secuencia previa',
  'Sede SEGIP',
  'Franja horaria',
  'Modalidad de pago',
  'Preparación',
  'Revisión documental',
]

export const GEN_COLORES = ['#0b6b5b', '#2f6f8f', '#b07a12', '#7a4b8c', '#c2452d', '#4a7c59']

export const HORAS_MEDICO = 2.0
export const HORAS_ANTECEDENTES = 2.5
export const HORAS_SEGIP = 2.5
export const HORAS_VIAJE_LOCAL = 0.5

export function costoViajeSede(zona: ZonaId, sede: SedeId): number {
  const minutos = DISTANCIAS[zona][sede]
  return 2 + Math.ceil(minutos / 12)
}

export function bin2(valor: number): string {
  return valor.toString(2).padStart(2, '0')
}
