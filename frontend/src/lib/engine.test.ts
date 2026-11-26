import { describe, expect, it } from 'vitest'
import fixture from '../../../shared/parity_fixture.json'
import { optimizarLocal } from './engine'
import { construirPlan } from './plan'
import type { ConfigGA, Individuo, Perfil } from './types'

interface CasoFixture {
  nombre: string
  perfil: Perfil
  config: ConfigGA
  esperado: {
    validacion_habilitado: boolean
    mejor: Individuo
    historial: Array<{
      generacion: number
      max: number
      promedio: number
      min: number
      diversidad: number
      poblacion: Array<{ cromosoma: string; fitness: number; ruleta: number }>
      operacion: {
        padre1: string
        padre2: string
        corte: number | null
        hijo1: string
        hijo2: string
        mutaciones: Array<{ individuo: number; bit: number; antes: string; despues: string }>
        fitness_hijos: number[]
      } | null
    }>
    plan: {
      cromosoma: string
      tiempo_total_horas: number
      dias_estimados: number
      costo_total: number
      pasos: string[]
      riesgo: { porcentaje: number; nivel: string }
    }
  }
}

const casos = (fixture as unknown as { casos: CasoFixture[] }).casos

describe('paridad del motor TypeScript con Python', () => {
  for (const caso of casos) {
    it(caso.nombre, () => {
      const salida = optimizarLocal(caso.perfil, caso.config)
      const esperado = caso.esperado

      expect(salida.principal.mejor.cromosoma).toBe(esperado.mejor.cromosoma)
      expect(salida.principal.mejor.fitness).toBeCloseTo(esperado.mejor.fitness, 10)
      expect(salida.principal.mejor.subpuntajes).toEqual(esperado.mejor.subpuntajes)
      expect(salida.principal.mejor.penalizacion).toBe(esperado.mejor.penalizacion)
      expect(salida.principal.mejor.valido).toBe(esperado.mejor.valido)
      expect(salida.principal.mejor.ruleta).toBeCloseTo(esperado.mejor.ruleta, 10)

      expect(salida.principal.historial).toHaveLength(esperado.historial.length)
      for (let g = 0; g < esperado.historial.length; g += 1) {
        const real = salida.principal.historial[g]
        const ref = esperado.historial[g]
        expect(real.generacion).toBe(ref.generacion)
        expect(real.max).toBeCloseTo(ref.max, 10)
        expect(real.promedio).toBeCloseTo(ref.promedio, 10)
        expect(real.min).toBeCloseTo(ref.min, 10)
        expect(real.diversidad).toBe(ref.diversidad)
        expect(real.poblacion).toHaveLength(ref.poblacion.length)
        for (let i = 0; i < ref.poblacion.length; i += 1) {
          expect(real.poblacion[i].cromosoma).toBe(ref.poblacion[i].cromosoma)
          expect(real.poblacion[i].fitness).toBeCloseTo(ref.poblacion[i].fitness, 10)
          expect(real.poblacion[i].ruleta).toBeCloseTo(ref.poblacion[i].ruleta, 10)
        }
        if (ref.operacion) {
          expect(real.operacion).not.toBeNull()
          expect(real.operacion?.corte).toBe(ref.operacion.corte)
          expect(real.operacion?.padre1).toBe(ref.operacion.padre1)
          expect(real.operacion?.padre2).toBe(ref.operacion.padre2)
          expect(real.operacion?.hijo1).toBe(ref.operacion.hijo1)
          expect(real.operacion?.hijo2).toBe(ref.operacion.hijo2)
          expect(real.operacion?.mutaciones).toEqual(ref.operacion.mutaciones)
          expect(real.operacion?.fitness_hijos).toEqual(ref.operacion.fitness_hijos)
        } else {
          expect(real.operacion).toBeNull()
        }
      }

      const plan = construirPlan(caso.perfil, salida.principal.mejor)
      expect(plan.cromosoma).toBe(esperado.plan.cromosoma)
      expect(plan.tiempo_total_horas).toBeCloseTo(esperado.plan.tiempo_total_horas, 10)
      expect(plan.dias_estimados).toBe(esperado.plan.dias_estimados)
      expect(plan.costo_total).toBe(esperado.plan.costo_total)
      expect(plan.pasos.map((p) => p.clave)).toEqual(esperado.plan.pasos)
      expect(plan.riesgo.porcentaje).toBeCloseTo(esperado.plan.riesgo.porcentaje, 10)
      expect(plan.riesgo.nivel).toBe(esperado.plan.riesgo.nivel)
    })
  }
})
