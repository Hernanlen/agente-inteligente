import { CATEGORIAS, ZONAS } from './knowledge'
import type { Bloqueo, Perfil, Validacion } from './types'

export function validarPerfil(perfil: Perfil): Validacion {
  const categoria = CATEGORIAS[perfil.categoria]
  const bloqueos: Bloqueo[] = []
  const advertencias: Validacion['advertencias'] = []

  if (!perfil.ci_vigente) {
    bloqueos.push({
      codigo: 'CI_VENCIDA',
      titulo: 'Cédula de Identidad vencida',
      mensaje:
        'El trámite no puede iniciarse con una C.I. vencida. Renueve su cédula en cualquier oficina del SEGIP antes de continuar.',
      requisito: 'Cédula de Identidad vigente y fotocopia legible',
    })
  }

  if (perfil.edad < categoria.edad_minima) {
    bloqueos.push({
      codigo: 'EDAD_MINIMA',
      titulo: `Edad mínima no cumplida para la categoría ${perfil.categoria}`,
      mensaje: `La categoría ${perfil.categoria} (${categoria.nombre}) exige ${categoria.edad_minima} años cumplidos. El postulante declara ${perfil.edad} años.`,
      requisito: `${categoria.edad_minima} años cumplidos al momento del trámite`,
    })
  }

  if (!(perfil.zona in ZONAS)) {
    bloqueos.push({
      codigo: 'ZONA_INVALIDA',
      titulo: 'Zona de residencia no reconocida',
      mensaje: 'Seleccione una zona válida de La Paz o El Alto.',
      requisito: 'Zona de residencia dentro del área metropolitana',
    })
  }

  if (perfil.edad >= categoria.edad_minima && perfil.edad < categoria.edad_minima + 1) {
    advertencias.push({
      codigo: 'EDAD_JUSTA',
      titulo: 'Verifique la fecha de cumpleaños',
      mensaje:
        'La edad mínima se computa al día del trámite. Confirme que los años estén cumplidos, no solo próximos a cumplirse.',
    })
  }

  if (!perfil.requisitos.medico) {
    advertencias.push({
      codigo: 'FALTA_MEDICO',
      titulo: 'Certificado médico pendiente',
      mensaje: 'El plan incluirá el centro médico como primer hito de la ruta.',
    })
  }

  return {
    habilitado: bloqueos.length === 0,
    bloqueos,
    advertencias,
    categoria,
    edad_minima: categoria.edad_minima,
    mensaje: bloqueos.length === 0
      ? 'Perfil habilitado: el agente puede iniciar la planificación evolutiva.'
      : 'Planificación detenida: resuelva el requisito habilitante señalado.',
  }
}
