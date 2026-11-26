import { optimizarLocal } from './engine'
import { PRIORIDADES } from './knowledge'
import { construirPlan } from './plan'
import { validarPerfil } from './validation'
import type { ConfigGA, Perfil, RespuestaOptimizar, Resultado } from './types'

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

let apiDisponible = false
let deteccion: Promise<boolean> | null = null

export function apiEstaDisponible(): boolean {
  return apiDisponible
}

/** Comprueba si existe el backend FastAPI; si no, el motor local toma el control. */
export async function detectarApi(): Promise<boolean> {
  if (deteccion) return deteccion
  deteccion = (async () => {
    // En GitHub Pages o al abrir el archivo desde disco no hay backend: evitar
    // una petición /api/salud que siempre terminaría en 404.
    const soloFrontend =
      !API_BASE &&
      (window.location.protocol === 'file:' || window.location.hostname.endsWith('.github.io'))
    if (soloFrontend) {
      apiDisponible = false
      return false
    }
    try {
      const control = new AbortController()
      const temporizador = setTimeout(() => control.abort(), 1800)
      const respuesta = await fetch(`${API_BASE}/api/salud`, {
        signal: control.signal,
        headers: { Accept: 'application/json' },
      })
      clearTimeout(temporizador)
      if (!respuesta.ok) return false
      const datos = (await respuesta.json()) as { estado?: string }
      apiDisponible = datos?.estado === 'ok'
      return apiDisponible
    } catch {
      apiDisponible = false
      return false
    }
  })()
  return deteccion
}

function construirResultadoLocal(perfil: Perfil, config: ConfigGA): Resultado {
  const salida = optimizarLocal(perfil, config)
  const principal = salida.principal
  return {
    modelo: principal.modelo,
    mejor: principal.mejor,
    plan: construirPlan(perfil, principal.mejor),
    historial: principal.historial,
    evaluaciones: principal.evaluaciones,
    comparacion: salida.comparacion,
    cromosomas_iniciales: salida.cromosomas_iniciales,
    pesos: PRIORIDADES[perfil.prioridad].pesos,
    prioridad: PRIORIDADES[perfil.prioridad],
    config,
  }
}

export async function optimizarAgente(
  perfil: Perfil,
  config: ConfigGA,
): Promise<RespuestaOptimizar> {
  const inicio = performance.now()

  if (apiDisponible) {
    try {
      const control = new AbortController()
      const temporizador = setTimeout(() => control.abort(), 12000)
      const respuesta = await fetch(`${API_BASE}/api/optimizar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ perfil, config }),
        signal: control.signal,
      })
      clearTimeout(temporizador)
      if (respuesta.ok) {
        const datos = (await respuesta.json()) as RespuestaOptimizar
        return { ...datos, meta: { ...datos.meta, fuente: 'api' } }
      }
    } catch {
      // Si el backend falla en el aula, el navegador continúa en modo offline.
    }
  }

  // Pequeña pausa para que la interfaz pinte el estado de carga.
  await new Promise((resolve) => setTimeout(resolve, 50))
  const validacion = validarPerfil(perfil)
  if (!validacion.habilitado) {
    return {
      validacion,
      perfil,
      config,
      resultado: null,
      meta: {
        fuente: 'offline',
        duracion_ms: Math.round(performance.now() - inicio),
      },
    }
  }

  const resultado = construirResultadoLocal(perfil, config)
  return {
    validacion,
    perfil,
    config,
    resultado,
    meta: {
      fuente: 'offline',
      duracion_ms: Math.round(performance.now() - inicio),
      motor: `AGS · N=${config.poblacion} · G=${config.generaciones}`,
      generado: new Date().toISOString(),
    },
  }
}
