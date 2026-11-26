import type { ConfigGA, Perfil } from './types'

const PERFIL_KEY = 'segip-ai-perfil-v1'
const CONFIG_KEY = 'segip-ai-config-v1'
const CHECKLIST_KEY = 'segip-ai-checklist-v1'

export const PERFIL_INICIAL: Perfil = {
  nombre: '',
  edad: 20,
  ci_vigente: true,
  categoria: 'P',
  zona: 'zona_sur',
  requisitos: {
    medico: false,
    autoescuela: false,
    antecedentes: false,
    deposito: false,
  },
  prioridad: 'equilibrado',
}

export const CONFIG_INICIAL: ConfigGA = {
  poblacion: 16,
  generaciones: 50,
  pc: 0.8,
  pm: 0.12,
  modelo: 'estado_fijo',
  semilla: 7,
}

export function cargarPerfil(): Perfil {
  try {
    const crudo = localStorage.getItem(PERFIL_KEY)
    if (!crudo) return { ...PERFIL_INICIAL, requisitos: { ...PERFIL_INICIAL.requisitos } }
    const datos = JSON.parse(crudo) as Partial<Perfil>
    return {
      ...PERFIL_INICIAL,
      ...datos,
      requisitos: { ...PERFIL_INICIAL.requisitos, ...(datos.requisitos ?? {}) },
    }
  } catch {
    return { ...PERFIL_INICIAL, requisitos: { ...PERFIL_INICIAL.requisitos } }
  }
}

export function guardarPerfil(perfil: Perfil): void {
  try {
    localStorage.setItem(PERFIL_KEY, JSON.stringify(perfil))
  } catch {
    // Almacenamiento no disponible (modo privado): el plan sigue funcionando.
  }
}

export function cargarConfig(): ConfigGA {
  try {
    const crudo = localStorage.getItem(CONFIG_KEY)
    if (!crudo) return { ...CONFIG_INICIAL }
    return { ...CONFIG_INICIAL, ...(JSON.parse(crudo) as Partial<ConfigGA>) }
  } catch {
    return { ...CONFIG_INICIAL }
  }
}

export function guardarConfig(config: ConfigGA): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
  } catch {
    // Ignorar.
  }
}

function leerChecklists(): Record<string, Record<string, boolean>> {
  try {
    const crudo = localStorage.getItem(CHECKLIST_KEY)
    return crudo ? (JSON.parse(crudo) as Record<string, Record<string, boolean>>) : {}
  } catch {
    return {}
  }
}

export function cargarChecklist(cromosoma: string): Record<string, boolean> {
  return leerChecklists()[cromosoma] ?? {}
}

export function guardarChecklist(cromosoma: string, estado: Record<string, boolean>): void {
  try {
    const todos = leerChecklists()
    todos[cromosoma] = estado
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(todos))
  } catch {
    // Ignorar.
  }
}
