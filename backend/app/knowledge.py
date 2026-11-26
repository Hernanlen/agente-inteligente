"""Base de conocimiento del entorno SEGIP-SEGELIC (La Paz / El Alto).

Todos los valores son referenciales y didácticos. Provienen del informe
"Diseño de un Agente Inteligente basado en Algoritmos Genéticos para la
obtención de la Licencia de Conducir" y de fuentes públicas citadas en él.
Antes de usar el plan en una gestión real, el ciudadano debe verificar
aranceles, horarios y requisitos vigentes en SEGIP / Banco Unión.
"""

from __future__ import annotations

# ---------------------------------------------------------------------------
# Categorías de licencia (Tabla 1 del informe)
# ---------------------------------------------------------------------------
CATEGORIAS: dict[str, dict] = {
    "M": {
        "id": "M",
        "nombre": "Motociclista",
        "tipo_vehiculo": "Motocicletas",
        "edad_minima": 18,
        "arancel": 80,
    },
    "P": {
        "id": "P",
        "nombre": "Particular",
        "tipo_vehiculo": "Automóviles de uso privado",
        "edad_minima": 18,
        "arancel": 225,
    },
    "T": {
        "id": "T",
        "nombre": "Motorista",
        "tipo_vehiculo": "Maquinaria y vehículos especiales",
        "edad_minima": 21,
        "arancel": 80,
    },
    "A": {
        "id": "A",
        "nombre": "Profesional A",
        "tipo_vehiculo": "Transporte público y carga",
        "edad_minima": 21,
        "arancel": 225,
    },
}

# ---------------------------------------------------------------------------
# Sedes operativas (horario continuo 07:00 – 15:00)
# ---------------------------------------------------------------------------
SEDES: dict[str, dict] = {
    "norte": {
        "id": "norte",
        "nombre": "Zona Norte",
        "direccion": "Calle Bolívar esq. Av. Sucre",
        "ciudad": "La Paz",
        "espera_base_min": 35,
        "calidad": 90,
    },
    "san_pedro": {
        "id": "san_pedro",
        "nombre": "San Pedro",
        "direccion": "Av. 20 de Octubre, Edif. Mollinedo",
        "ciudad": "La Paz",
        "espera_base_min": 45,
        "calidad": 85,
    },
    "irpavi": {
        "id": "irpavi",
        "nombre": "Irpavi",
        "direccion": "Megacenter",
        "ciudad": "La Paz",
        "espera_base_min": 20,
        "calidad": 95,
    },
    "el_alto": {
        "id": "el_alto",
        "nombre": "El Alto",
        "direccion": "Av. Juan Pablo II N° 200",
        "ciudad": "El Alto",
        "espera_base_min": 30,
        "calidad": 88,
    },
}

# Matriz de cercanía: minutos de viaje (una ida) desde la zona de residencia.
DISTANCIAS: dict[str, dict[str, int]] = {
    "centro_norte": {"norte": 10, "san_pedro": 18, "irpavi": 40, "el_alto": 38},
    "san_pedro": {"norte": 18, "san_pedro": 7, "irpavi": 32, "el_alto": 45},
    "zona_sur": {"norte": 40, "san_pedro": 30, "irpavi": 9, "el_alto": 55},
    "el_alto": {"norte": 35, "san_pedro": 42, "irpavi": 55, "el_alto": 8},
}

ZONAS: dict[str, dict] = {
    "centro_norte": {"id": "centro_norte", "nombre": "Centro / Norte"},
    "san_pedro": {"id": "san_pedro", "nombre": "San Pedro / Sopocachi"},
    "zona_sur": {"id": "zona_sur", "nombre": "Zona Sur / Irpavi"},
    "el_alto": {"id": "el_alto", "nombre": "El Alto"},
}

# ---------------------------------------------------------------------------
# Gen 1 — Secuencia de trámites previos
# ---------------------------------------------------------------------------
SECUENCIAS: dict[str, dict] = {
    "00": {
        "codigo": "00",
        "etiqueta": "Médico → Autoescuela → Antecedentes → Banco",
        "pasos": ["medico", "autoescuela", "antecedentes", "banco"],
        "dias": 5,
        "valido": True,
    },
    "01": {
        "codigo": "01",
        "etiqueta": "Antecedentes → Médico → Autoescuela → Banco",
        "pasos": ["antecedentes", "medico", "autoescuela", "banco"],
        "dias": 6,
        "valido": True,
    },
    "10": {
        "codigo": "10",
        "etiqueta": "Autoescuela → Médico → Antecedentes → Banco",
        "pasos": ["autoescuela", "medico", "antecedentes", "banco"],
        "dias": 4,
        "valido": True,
    },
    "11": {
        "codigo": "11",
        "etiqueta": "Presentación directa al SEGIP (sin requisitos)",
        "pasos": [],
        "dias": 1,
        "valido": False,
    },
}

# ---------------------------------------------------------------------------
# Gen 2 — Sede SEGIP: usa SEDES (00 norte, 01 San Pedro, 10 Irpavi, 11 El Alto)
# ---------------------------------------------------------------------------
SEDE_POR_GEN = {0: "norte", 1: "san_pedro", 2: "irpavi", 3: "el_alto"}

# ---------------------------------------------------------------------------
# Gen 3 — Franja horaria
# ---------------------------------------------------------------------------
FRANJAS: dict[str, dict] = {
    "00": {
        "codigo": "00",
        "etiqueta": "07:00 – 09:00",
        "nombre": "Temprano",
        "factor_congestion": 0.70,
        "aprobacion": 100,
    },
    "01": {
        "codigo": "01",
        "etiqueta": "09:00 – 11:00",
        "nombre": "Hora pico",
        "factor_congestion": 1.50,
        "aprobacion": 78,
    },
    "10": {
        "codigo": "10",
        "etiqueta": "11:00 – 13:00",
        "nombre": "Franja media",
        "factor_congestion": 1.00,
        "aprobacion": 88,
    },
    "11": {
        "codigo": "11",
        "etiqueta": "13:00 – 15:00",
        "nombre": "Tarde",
        "factor_congestion": 0.85,
        "aprobacion": 84,
    },
}

# ---------------------------------------------------------------------------
# Gen 4 — Modalidad de pago del arancel
# ---------------------------------------------------------------------------
PAGOS: dict[str, dict] = {
    "00": {
        "codigo": "00",
        "etiqueta": "Ventanilla Banco Unión (hora pico)",
        "canal": "Ventanilla",
        "espera_min": 90,
        "valido": True,
    },
    "01": {
        "codigo": "01",
        "etiqueta": "Ventanilla Banco Unión (hora valle)",
        "canal": "Ventanilla",
        "espera_min": 30,
        "valido": True,
    },
    "10": {
        "codigo": "10",
        "etiqueta": "Pago QR SEGIP (UNImóvil Plus)",
        "canal": "QR digital",
        "espera_min": 5,
        "valido": True,
    },
    "11": {
        "codigo": "11",
        "etiqueta": "Omisión del pago de arancel",
        "canal": "Ninguno",
        "espera_min": 0,
        "valido": False,
    },
}

# ---------------------------------------------------------------------------
# Gen 5 — Preparación de conducción
# ---------------------------------------------------------------------------
PREPARACION: dict[str, dict] = {
    "00": {
        "codigo": "00",
        "etiqueta": "Curso mínimo obligatorio (sin preparación adicional)",
        "aprobacion": 58,
        "costo": 300,
        "horas": 4,
        "valido": True,
    },
    "01": {
        "codigo": "01",
        "etiqueta": "Curso práctico básico en autoescuela",
        "aprobacion": 72,
        "costo": 350,
        "horas": 6,
        "valido": True,
    },
    "10": {
        "codigo": "10",
        "etiqueta": "Capacitación integral + simulador académico",
        "aprobacion": 94,
        "costo": 600,
        "horas": 10,
        "valido": True,
    },
    "11": {
        "codigo": "11",
        "etiqueta": "Sin certificación de autoescuela",
        "aprobacion": 20,
        "costo": 0,
        "horas": 0,
        "valido": False,
    },
}

# ---------------------------------------------------------------------------
# Gen 6 — Protocolo de revisión documental
# ---------------------------------------------------------------------------
REVISION: dict[str, dict] = {
    "00": {
        "codigo": "00",
        "etiqueta": "Sin revisión previa de la carpeta",
        "aprobacion": 40,
        "horas": 0,
        "costo": 0,
    },
    "01": {
        "codigo": "01",
        "etiqueta": "Revisión básica de C.I.",
        "aprobacion": 65,
        "horas": 0.5,
        "costo": 0,
    },
    "10": {
        "codigo": "10",
        "etiqueta": "Verificación completa de los 5 requisitos",
        "aprobacion": 88,
        "horas": 1.0,
        "costo": 5,
    },
    "11": {
        "codigo": "11",
        "etiqueta": "Verificación integral + copias y foto 4×4",
        "aprobacion": 98,
        "horas": 1.5,
        "costo": 15,
    },
}

# ---------------------------------------------------------------------------
# Preferencias de optimización (pesos de la función de idoneidad)
# ---------------------------------------------------------------------------
PRIORIDADES: dict[str, dict] = {
    "equilibrado": {
        "id": "equilibrado",
        "nombre": "Equilibrado",
        "descripcion": "Balance entre cumplimiento, tiempo, costo y probabilidad de aprobación.",
        "pesos": {"C": 0.40, "T": 0.25, "E": 0.15, "A": 0.20},
    },
    "tiempo": {
        "id": "tiempo",
        "nombre": "Menor tiempo",
        "descripcion": "Prioriza reducir horas de gestión y días de espera.",
        "pesos": {"C": 0.35, "T": 0.40, "E": 0.10, "A": 0.15},
    },
    "costo": {
        "id": "costo",
        "nombre": "Menor costo",
        "descripcion": "Prioriza el ahorro económico directo e indirecto.",
        "pesos": {"C": 0.35, "T": 0.15, "E": 0.35, "A": 0.15},
    },
    "aprobacion": {
        "id": "aprobacion",
        "nombre": "Máxima aprobación",
        "descripcion": "Prioriza minimizar el riesgo de rechazo en el Área de Descarte.",
        "pesos": {"C": 0.35, "T": 0.15, "E": 0.10, "A": 0.40},
    },
}

# ---------------------------------------------------------------------------
# Costos referenciales
# ---------------------------------------------------------------------------
COSTO_MEDICO = 50
COSTO_ANTECEDENTES = 150
COSTO_VIAJE_LOCAL = 4  # ida, promedio urbano
HORAS_MEDICO = 2.0
HORAS_ANTECEDENTES = 2.5
HORAS_SEGIP = 2.5
HORAS_VIAJE_LOCAL = 0.5

REQUISITOS = [
    {
        "id": "medico",
        "nombre": "Certificado médico de aptitud",
        "detalle": "Original de un centro de salud autorizado por SEGIP-SEGELIC.",
        "costo": COSTO_MEDICO,
    },
    {
        "id": "autoescuela",
        "nombre": "Certificado de aprobación de conducción",
        "detalle": "Evaluación teórico-práctica en una escuela de conducción autorizada.",
        "costo": None,
    },
    {
        "id": "antecedentes",
        "nombre": "Certificado de antecedentes 3 en 1",
        "detalle": "FELCC, FELCN y Tránsito. Incluye fotografía 4×4 con fondo rojo.",
        "costo": COSTO_ANTECEDENTES,
    },
    {
        "id": "deposito",
        "nombre": "Constancia de depósito del arancel",
        "detalle": "Ventanilla Banco Unión o Pago QR SEGIP (UNImóvil Plus).",
        "costo": None,
    },
]


def costo_viaje_sede(zona: str, sede_id: str) -> int:
    """Costo referencial de un viaje (ida) en transporte público."""
    minutos = DISTANCIAS[zona][sede_id]
    return 2 + -(-minutos // 12)  # 2 Bs base + 1 Bs por cada 12 min


def catalogo_publico() -> dict:
    """Catálogo serializable que consume el frontend."""
    return {
        "categorias": CATEGORIAS,
        "sedes": SEDES,
        "zonas": ZONAS,
        "distancias": DISTANCIAS,
        "franjas": FRANJAS,
        "pagos": PAGOS,
        "preparacion": PREPARACION,
        "revision": REVISION,
        "secuencias": SECUENCIAS,
        "prioridades": PRIORIDADES,
        "requisitos": REQUISITOS,
        "costos": {
            "medico": COSTO_MEDICO,
            "antecedentes": COSTO_ANTECEDENTES,
            "viaje_local": COSTO_VIAJE_LOCAL,
        },
        "horario_segip": "07:00 – 15:00 (atención continua)",
        "nota": (
            "Datos referenciales con fines académicos. Verifique aranceles y "
            "requisitos vigentes en SEGIP / Banco Unión antes de iniciar el trámite."
        ),
    }
