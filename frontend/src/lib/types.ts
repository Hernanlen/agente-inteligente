export type CategoriaId = 'M' | 'P' | 'T' | 'A'
export type ZonaId = 'centro_norte' | 'san_pedro' | 'zona_sur' | 'el_alto'
export type SedeId = 'norte' | 'san_pedro' | 'irpavi' | 'el_alto'
export type PrioridadId = 'equilibrado' | 'tiempo' | 'costo' | 'aprobacion'
export type ModeloId = 'estado_fijo' | 'poblacional'

export interface Requisitos {
  medico: boolean
  autoescuela: boolean
  antecedentes: boolean
  deposito: boolean
}

export interface Perfil {
  nombre: string
  edad: number
  ci_vigente: boolean
  categoria: CategoriaId
  zona: ZonaId
  requisitos: Requisitos
  prioridad: PrioridadId
}

export interface ConfigGA {
  poblacion: number
  generaciones: number
  pc: number
  pm: number
  modelo: ModeloId
  semilla: number
}

export interface Pesos {
  C: number
  T: number
  E: number
  A: number
}

export interface Categoria {
  id: CategoriaId
  nombre: string
  tipo_vehiculo: string
  edad_minima: number
  arancel: number
}

export interface Sede {
  id: SedeId
  nombre: string
  direccion: string
  ciudad: string
  espera_base_min: number
  calidad: number
}

export interface Zona {
  id: ZonaId
  nombre: string
}

export interface Franja {
  codigo: string
  etiqueta: string
  nombre: string
  factor_congestion: number
  aprobacion: number
}

export interface Pago {
  codigo: string
  etiqueta: string
  canal: string
  espera_min: number
  valido: boolean
}

export interface Preparacion {
  codigo: string
  etiqueta: string
  aprobacion: number
  costo: number
  horas: number
  valido: boolean
}

export interface Revision {
  codigo: string
  etiqueta: string
  aprobacion: number
  horas: number
  costo: number
}

export interface Secuencia {
  codigo: string
  etiqueta: string
  pasos: string[]
  dias: number
  valido: boolean
}

export interface Prioridad {
  id: PrioridadId
  nombre: string
  descripcion: string
  pesos: Pesos
}

export interface RequisitoInfo {
  id: string
  nombre: string
  detalle: string
  costo: number | null
}

export interface Catalogo {
  categorias: Record<CategoriaId, Categoria>
  sedes: Record<SedeId, Sede>
  zonas: Record<ZonaId, Zona>
  distancias: Record<ZonaId, Record<SedeId, number>>
  franjas: Record<string, Franja>
  pagos: Record<string, Pago>
  preparacion: Record<string, Preparacion>
  revision: Record<string, Revision>
  secuencias: Record<string, Secuencia>
  prioridades: Record<PrioridadId, Prioridad>
  requisitos: RequisitoInfo[]
  costos: { medico: number; antecedentes: number; viaje_local: number }
  horario_segip: string
  nota: string
}

export interface Gene {
  gen: number
  nombre: string
  bits: string
  valor: number
  etiqueta: string
}

export interface Subpuntajes {
  C: number
  T: number
  E: number
  A: number
}

export interface Individuo {
  cromosoma: string
  fitness: number
  subpuntajes: Subpuntajes
  penalizacion: number
  valido: boolean
  ruleta: number
  genes?: Gene[]
  invalidos?: string[]
}

export interface Mutacion {
  individuo: number
  bit: number
  antes: string
  despues: string
}

export interface Operacion {
  padre1: string
  padre2: string
  corte: number | null
  hijo1_base: string
  hijo2_base: string
  hijo1: string
  hijo2: string
  mutaciones: Mutacion[]
  fitness_padres: number[]
  fitness_hijos: number[]
}

export interface Generacion {
  generacion: number
  max: number
  promedio: number
  min: number
  diversidad: number
  poblacion: Individuo[]
  operacion: Operacion | null
}

export interface Bloqueo {
  codigo: string
  titulo: string
  mensaje: string
  requisito: string
}

export interface Advertencia {
  codigo: string
  titulo: string
  mensaje: string
}

export interface Validacion {
  habilitado: boolean
  bloqueos: Bloqueo[]
  advertencias: Advertencia[]
  categoria: Categoria
  edad_minima: number
  mensaje: string
}

export interface Paso {
  orden: number
  clave: string
  titulo: string
  descripcion: string
  institucion: string
  lugar: string
  duracion_horas: number
  costo: number
  estado: 'pendiente' | 'completado'
  documentos: string[]
}

export interface ChecklistItem {
  id: string
  documento: string
  detalle: string
  obligatorio: boolean
  listo: boolean
}

export interface Plan {
  cromosoma: string
  apto: boolean
  secuencia: string
  sede: Sede & {
    espera_estimada_min: number
    viaje_min: number
    costo_viaje_ida: number
  }
  franja: Franja
  pago: Pago
  preparacion: Preparacion
  revision: Revision
  pasos: Paso[]
  tiempo_total_horas: number
  dias_estimados: number
  costo_total: number
  costo_desglose: { concepto: string; monto: number }[]
  checklist: ChecklistItem[]
  riesgo: { porcentaje: number; nivel: 'bajo' | 'medio' | 'alto' }
  advertencias: string[]
  categoria: Categoria
  perfil: { nombre: string; edad: number; zona: string; prioridad: string }
  nota: string
}

export interface ResumenGeneracion {
  generacion: number
  max: number
  promedio: number
  min: number
  diversidad: number
}

export interface ComparacionModelo {
  generaciones: ResumenGeneracion[]
  mejor: number
  promedio_final: number
}

export interface Comparacion {
  estado_fijo: ComparacionModelo
  poblacional: ComparacionModelo
  semilla: number
}

export interface Resultado {
  modelo: ModeloId
  mejor: Individuo
  plan: Plan
  historial: Generacion[]
  evaluaciones: number
  comparacion: Comparacion
  cromosomas_iniciales: string[]
  pesos: Pesos
  prioridad: Prioridad
  config: ConfigGA
}

export interface RespuestaOptimizar {
  validacion: Validacion
  perfil: Perfil
  config: ConfigGA
  resultado: Resultado | null
  meta: {
    duracion_ms?: number
    motor?: string
    generado?: string
    fuente?: 'api' | 'offline'
  }
}

export type Vista = 'plan' | 'evolucion' | 'inspector' | 'comparador' | 'metodologia'
