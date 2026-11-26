"""Módulo de Entrada y Pre-validación (sensores del agente).

Aplica las reglas habilitantes obligatorias antes de permitir que el motor
evolutivo planifique. Si una regla falla, el agente se detiene y devuelve el
requisito que el ciudadano debe resolver primero.
"""

from __future__ import annotations

from . import knowledge as kb


def validar_perfil(perfil: dict) -> dict:
    categoria = kb.CATEGORIAS[perfil["categoria"]]
    bloqueos: list[dict] = []
    advertencias: list[dict] = []

    if not perfil["ci_vigente"]:
        bloqueos.append(
            {
                "codigo": "CI_VENCIDA",
                "titulo": "Cédula de Identidad vencida",
                "mensaje": (
                    "El trámite no puede iniciarse con una C.I. vencida. "
                    "Renueve su cédula en cualquier oficina del SEGIP antes de continuar."
                ),
                "requisito": "Cédula de Identidad vigente y fotocopia legible",
            }
        )

    if perfil["edad"] < categoria["edad_minima"]:
        bloqueos.append(
            {
                "codigo": "EDAD_MINIMA",
                "titulo": f"Edad mínima no cumplida para la categoría {perfil['categoria']}",
                "mensaje": (
                    f"La categoría {perfil['categoria']} ({categoria['nombre']}) exige "
                    f"{categoria['edad_minima']} años cumplidos. El postulante declara "
                    f"{perfil['edad']} años."
                ),
                "requisito": f"{categoria['edad_minima']} años cumplidos al momento del trámite",
            }
        )

    if perfil["zona"] not in kb.ZONAS:
        bloqueos.append(
            {
                "codigo": "ZONA_INVALIDA",
                "titulo": "Zona de residencia no reconocida",
                "mensaje": "Seleccione una zona válida de La Paz o El Alto.",
                "requisito": "Zona de residencia dentro del área metropolitana",
            }
        )

    if perfil["edad"] >= categoria["edad_minima"] and perfil["edad"] < categoria["edad_minima"] + 1:
        advertencias.append(
            {
                "codigo": "EDAD_JUSTA",
                "titulo": "Verifique la fecha de cumpleaños",
                "mensaje": (
                    "La edad mínima se computa al día del trámite. Confirme que los "
                    "años estén cumplidos, no solo próximos a cumplirse."
                ),
            }
        )

    if not perfil["requisitos"]["medico"]:
        advertencias.append(
            {
                "codigo": "FALTA_MEDICO",
                "titulo": "Certificado médico pendiente",
                "mensaje": "El plan incluirá el centro médico como primer hito de la ruta.",
            }
        )

    return {
        "habilitado": len(bloqueos) == 0,
        "bloqueos": bloqueos,
        "advertencias": advertencias,
        "categoria": categoria,
        "edad_minima": categoria["edad_minima"],
        "mensaje": (
            "Perfil habilitado: el agente puede iniciar la planificación evolutiva."
            if not bloqueos
            else "Planificación detenida: resuelva el requisito habilitante señalado."
        ),
    }
