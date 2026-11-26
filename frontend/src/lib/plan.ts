import {
  CATEGORIAS,
  HORAS_ANTECEDENTES,
  HORAS_MEDICO,
  HORAS_SEGIP,
  HORAS_VIAJE_LOCAL,
  PRIORIDADES,
  ZONAS,
  costoViajeSede,
} from './knowledge'
import { decodificar, metricas, r1 } from './engine'
import type { ChecklistItem, Individuo, Paso, Perfil, Plan } from './types'

interface DatosPaso {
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

function paso(datos: DatosPaso): Paso {
  return {
    ...datos,
    duracion_horas: r1(datos.duracion_horas),
  }
}

export function construirPlan(perfil: Perfil, individuo: Individuo): Plan {
  const genes = decodificar(individuo.cromosoma)
  const req = perfil.requisitos
  const categoria = CATEGORIAS[perfil.categoria]
  const m = metricas(perfil, genes)

  const pasos: Paso[] = []
  let orden = 1

  for (const clave of genes.secuencia.pasos) {
    if (clave === 'medico') {
      const hecho = req.medico
      pasos.push(
        paso({
          orden,
          clave: 'medico',
          titulo: 'Certificado médico de aptitud',
          descripcion:
            'Evaluación física y psicológica en un centro de salud autorizado. El certificado tiene vigencia limitada: coordínelo con la fecha del SEGIP.',
          institucion: 'Centro de salud autorizado SEGIP-SEGELIC',
          lugar: 'Red de centros habilitados en La Paz / El Alto',
          duracion_horas: hecho ? 0 : HORAS_MEDICO + HORAS_VIAJE_LOCAL,
          costo: hecho ? 0 : 50,
          estado: hecho ? 'completado' : 'pendiente',
          documentos: ['Cédula de Identidad', 'Fotografía 4×4 (si el centro la exige)'],
        }),
      )
      orden += 1
    } else if (clave === 'autoescuela') {
      const hecho = req.autoescuela
      const prep = genes.preparacion
      pasos.push(
        paso({
          orden,
          clave: 'autoescuela',
          titulo: 'Curso y certificación de conducción',
          descripcion: `${prep.etiqueta}. Incluye evaluación teórica y práctica; la escuela emite el certificado de aprobación exigido por SEGIP.`,
          institucion: 'Escuela de conducción autorizada',
          lugar: 'Sede de la autoescuela elegida',
          duracion_horas: hecho ? 0 : prep.horas,
          costo: hecho ? 0 : prep.valido ? prep.costo : 0,
          estado: hecho ? 'completado' : 'pendiente',
          documentos: ['Cédula de Identidad', 'Certificado médico (si la escuela lo exige)'],
        }),
      )
      orden += 1
    } else if (clave === 'antecedentes') {
      const hecho = req.antecedentes
      pasos.push(
        paso({
          orden,
          clave: 'antecedentes',
          titulo: 'Certificado de antecedentes 3 en 1',
          descripcion:
            'Certificado unificado de FELCC, FELCN y Dirección Nacional de Tránsito. Se solicita con fotografía 4×4 con fondo rojo.',
          institucion: 'Policía Boliviana',
          lugar: 'Oficinas de antecedentes / Banco Unión',
          duracion_horas: hecho ? 0 : HORAS_ANTECEDENTES + HORAS_VIAJE_LOCAL,
          costo: hecho ? 0 : 150,
          estado: hecho ? 'completado' : 'pendiente',
          documentos: ['Cédula de Identidad', 'Fotografía 4×4 fondo rojo', 'Depósito de 150 Bs.'],
        }),
      )
      orden += 1
    } else if (clave === 'banco') {
      const hecho = req.deposito
      const pago = genes.pago
      pasos.push(
        paso({
          orden,
          clave: 'banco',
          titulo: 'Pago del arancel SEGIP',
          descripcion: `${pago.etiqueta}. Arancel de la categoría ${perfil.categoria} (${categoria.nombre}): ${categoria.arancel} Bs. Conserve el comprobante original.`,
          institucion: 'Banco Unión',
          lugar: genes.g4 === 2 ? 'Pago QR SEGIP / UNImóvil Plus' : 'Ventanilla Banco Unión',
          duracion_horas: hecho
            ? 0
            : genes.g4 === 2
              ? pago.espera_min / 60
              : pago.espera_min / 60 + HORAS_VIAJE_LOCAL,
          costo: hecho ? 0 : categoria.arancel,
          estado: hecho ? 'completado' : 'pendiente',
          documentos: ['Cédula de Identidad', 'Comprobante de pago original'],
        }),
      )
      orden += 1
    }
  }

  const rev = genes.revision
  pasos.push(
    paso({
      orden,
      clave: 'revision',
      titulo: 'Verificación documental previa',
      descripcion: `${rev.etiqueta}. Revise la carpeta completa antes de salir de casa para evitar observaciones en el Área de Descarte.`,
      institucion: 'Autoverificación del postulante',
      lugar: 'Domicilio / revisión de carpeta',
      duracion_horas: rev.horas,
      costo: rev.costo,
      estado: 'pendiente',
      documentos: ['Carpeta completa', 'Copias de respaldo', 'Fotografía 4×4'],
    }),
  )
  orden += 1

  pasos.push(
    paso({
      orden,
      clave: 'segip',
      titulo: 'Trámite presencial en SEGIP-SEGELIC',
      descripcion:
        'Presente la carpeta en el Área de Descarte, recoja su ticket y complete captura biométrica, firma de la Ficha Kardex y entrega de la licencia.',
      institucion: 'SEGIP — SEGELIC',
      lugar: `${genes.sede.nombre} — ${genes.sede.direccion}`,
      duracion_horas: HORAS_SEGIP + m.espera_sede_min / 60 + (2 * m.viaje_sede_min) / 60,
      costo: 0,
      estado: 'pendiente',
      documentos: [
        'Cédula de Identidad original y fotocopia',
        'Certificado médico',
        'Certificado de autoescuela',
        'Antecedentes 3 en 1 + foto 4×4 roja',
        'Comprobante de depósito / Pago QR',
      ],
    }),
  )

  const checklist: ChecklistItem[] = [
    {
      id: 'ci',
      documento: 'Cédula de Identidad original y fotocopia legible',
      detalle: 'Debe estar vigente; el número y los datos deben coincidir con el formulario.',
      obligatorio: true,
      listo: perfil.ci_vigente,
    },
    {
      id: 'medico',
      documento: 'Certificado médico de aptitud',
      detalle: 'Original emitido por un centro autorizado por SEGIP-SEGELIC.',
      obligatorio: true,
      listo: req.medico,
    },
    {
      id: 'autoescuela',
      documento: 'Certificado de aprobación de conducción',
      detalle: 'Emitido por una escuela de conducción autorizada.',
      obligatorio: true,
      listo: req.autoescuela,
    },
    {
      id: 'antecedentes',
      documento: 'Certificado de antecedentes 3 en 1',
      detalle: 'FELCC, FELCN y Tránsito, con fotografía 4×4 de fondo rojo.',
      obligatorio: true,
      listo: req.antecedentes,
    },
    {
      id: 'deposito',
      documento: 'Comprobante de depósito del arancel',
      detalle: 'Original de Banco Unión o constancia de Pago QR SEGIP.',
      obligatorio: true,
      listo: req.deposito,
    },
    {
      id: 'copias',
      documento: 'Copias de respaldo y fotografía 4×4 adicional',
      detalle: 'Recomendado por el protocolo de revisión integral para evitar rechazos.',
      obligatorio: false,
      listo: genes.g6 === 3,
    },
  ]

  const riesgo = r1(100 - individuo.subpuntajes.A)
  const nivel: 'bajo' | 'medio' | 'alto' = riesgo <= 12 ? 'bajo' : riesgo <= 25 ? 'medio' : 'alto'

  const advertencias: string[] = [...(individuo.invalidos ?? [])]
  if (genes.g6 === 0) advertencias.push('No se programó una revisión previa de la carpeta documental.')
  if (!req.autoescuela && genes.g5 === 0) {
    advertencias.push(
      'El plan asume rendición directa sin curso: la probabilidad de aprobación es baja.',
    )
  }
  if (genes.sede.id !== perfil.zona && m.viaje_sede_min >= 45) {
    advertencias.push(
      'La sede elegida está lejos de la zona de residencia; evalúe el tiempo y costo de traslado.',
    )
  }

  return {
    cromosoma: individuo.cromosoma,
    apto: individuo.valido,
    secuencia: genes.secuencia.etiqueta,
    sede: {
      ...genes.sede,
      espera_estimada_min: Math.floor(m.espera_sede_min + 0.5),
      viaje_min: m.viaje_sede_min,
      costo_viaje_ida: costoViajeSede(perfil.zona, genes.sede.id),
    },
    franja: genes.franja,
    pago: genes.pago,
    preparacion: genes.preparacion,
    revision: genes.revision,
    pasos,
    tiempo_total_horas: r1(m.horas),
    dias_estimados: m.dias,
    costo_total: m.costo,
    costo_desglose: m.desglose.filter((d) => d.monto > 0),
    checklist,
    riesgo: { porcentaje: riesgo, nivel },
    advertencias,
    categoria,
    perfil: {
      nombre: perfil.nombre,
      edad: perfil.edad,
      zona: ZONAS[perfil.zona].nombre,
      prioridad: PRIORIDADES[perfil.prioridad].nombre,
    },
    nota: 'Tiempos y costos referenciales con fines académicos. Confirme aranceles y horarios vigentes en SEGIP y Banco Unión.',
  }
}
