"""Actuadores del agente: hoja de ruta, checklist, costos y riesgo.

Convierte el mejor cromosoma en un plan legible para el ciudadano.
"""

from __future__ import annotations

from typing import Any

from . import knowledge as kb
from .engine import decodificar, metricas, r1


def _paso(
    *,
    orden: int,
    clave: str,
    titulo: str,
    descripcion: str,
    institucion: str,
    lugar: str,
    duracion_horas: float,
    costo: float,
    estado: str,
    documentos: list[str],
) -> dict:
    return {
        "orden": orden,
        "clave": clave,
        "titulo": titulo,
        "descripcion": descripcion,
        "institucion": institucion,
        "lugar": lugar,
        "duracion_horas": r1(duracion_horas),
        "costo": costo,
        "estado": estado,
        "documentos": documentos,
    }


def construir_plan(perfil: dict, individuo: dict) -> dict[str, Any]:
    genes = decodificar(individuo["cromosoma"])
    req = perfil["requisitos"]
    categoria = kb.CATEGORIAS[perfil["categoria"]]
    m = metricas(perfil, genes)

    pasos: list[dict] = []
    orden = 1
    for clave in genes["secuencia"]["pasos"]:
        if clave == "medico":
            hecho = req["medico"]
            pasos.append(
                _paso(
                    orden=orden,
                    clave="medico",
                    titulo="Certificado médico de aptitud",
                    descripcion=(
                        "Evaluación física y psicológica en un centro de salud autorizado. "
                        "El certificado tiene vigencia limitada: coordínelo con la fecha del SEGIP."
                    ),
                    institucion="Centro de salud autorizado SEGIP-SEGELIC",
                    lugar="Red de centros habilitados en La Paz / El Alto",
                    duracion_horas=0 if hecho else kb.HORAS_MEDICO + kb.HORAS_VIAJE_LOCAL,
                    costo=0 if hecho else kb.COSTO_MEDICO,
                    estado="completado" if hecho else "pendiente",
                    documentos=["Cédula de Identidad", "Fotografía 4×4 (si el centro la exige)"],
                )
            )
            orden += 1

        elif clave == "autoescuela":
            hecho = req["autoescuela"]
            prep = genes["preparacion"]
            pasos.append(
                _paso(
                    orden=orden,
                    clave="autoescuela",
                    titulo="Curso y certificación de conducción",
                    descripcion=(
                        f"{prep['etiqueta']}. Incluye evaluación teórica y práctica; "
                        "la escuela emite el certificado de aprobación exigido por SEGIP."
                    ),
                    institucion="Escuela de conducción autorizada",
                    lugar="Sede de la autoescuela elegida",
                    duracion_horas=0 if hecho else prep["horas"],
                    costo=0 if hecho else (prep["costo"] if prep["valido"] else 0),
                    estado="completado" if hecho else "pendiente",
                    documentos=["Cédula de Identidad", "Certificado médico (si la escuela lo exige)"],
                )
            )
            orden += 1

        elif clave == "antecedentes":
            hecho = req["antecedentes"]
            pasos.append(
                _paso(
                    orden=orden,
                    clave="antecedentes",
                    titulo="Certificado de antecedentes 3 en 1",
                    descripcion=(
                        "Certificado unificado de FELCC, FELCN y Dirección Nacional de Tránsito. "
                        "Se solicita con fotografía 4×4 con fondo rojo."
                    ),
                    institucion="Policía Boliviana",
                    lugar="Oficinas de antecedentes / Banco Unión",
                    duracion_horas=0 if hecho else kb.HORAS_ANTECEDENTES + kb.HORAS_VIAJE_LOCAL,
                    costo=0 if hecho else kb.COSTO_ANTECEDENTES,
                    estado="completado" if hecho else "pendiente",
                    documentos=["Cédula de Identidad", "Fotografía 4×4 fondo rojo", "Depósito de 150 Bs."],
                )
            )
            orden += 1

        elif clave == "banco":
            hecho = req["deposito"]
            pago = genes["pago"]
            pasos.append(
                _paso(
                    orden=orden,
                    clave="banco",
                    titulo="Pago del arancel SEGIP",
                    descripcion=(
                        f"{pago['etiqueta']}. Arancel de la categoría {perfil['categoria']} "
                        f"({categoria['nombre']}): {categoria['arancel']} Bs. "
                        "Conserve el comprobante original."
                    ),
                    institucion="Banco Unión",
                    lugar=(
                        "Pago QR SEGIP / UNImóvil Plus"
                        if genes["g4"] == 2
                        else "Ventanilla Banco Unión"
                    ),
                    duracion_horas=(
                        0
                        if hecho
                        else (
                            pago["espera_min"] / 60.0
                            if genes["g4"] == 2
                            else pago["espera_min"] / 60.0 + kb.HORAS_VIAJE_LOCAL
                        )
                    ),
                    costo=0 if hecho else categoria["arancel"],
                    estado="completado" if hecho else "pendiente",
                    documentos=["Cédula de Identidad", "Comprobante de pago original"],
                )
            )
            orden += 1

    # Revisión documental previa (Gen 6)
    rev = genes["revision"]
    pasos.append(
        _paso(
            orden=orden,
            clave="revision",
            titulo="Verificación documental previa",
            descripcion=(
                f"{rev['etiqueta']}. Revise la carpeta completa antes de salir de casa "
                "para evitar observaciones en el Área de Descarte."
            ),
            institucion="Autoverificación del postulante",
            lugar="Domicilio / revisión de carpeta",
            duracion_horas=rev["horas"],
            costo=rev["costo"],
            estado="pendiente",
            documentos=["Carpeta completa", "Copias de respaldo", "Fotografía 4×4"],
        )
    )
    orden += 1

    # SEGIP
    pasos.append(
        _paso(
            orden=orden,
            clave="segip",
            titulo="Trámite presencial en SEGIP-SEGELIC",
            descripcion=(
                "Presente la carpeta en el Área de Descarte, recoja su ticket y complete "
                "captura biométrica, firma de la Ficha Kardex y entrega de la licencia."
            ),
            institucion="SEGIP — SEGELIC",
            lugar=f"{genes['sede']['nombre']} — {genes['sede']['direccion']}",
            duracion_horas=(
                kb.HORAS_SEGIP
                + m["espera_sede_min"] / 60.0
                + (2 * m["viaje_sede_min"]) / 60.0
            ),
            costo=0,
            estado="pendiente",
            documentos=[
                "Cédula de Identidad original y fotocopia",
                "Certificado médico",
                "Certificado de autoescuela",
                "Antecedentes 3 en 1 + foto 4×4 roja",
                "Comprobante de depósito / Pago QR",
            ],
        )
    )

    checklist = [
        {
            "id": "ci",
            "documento": "Cédula de Identidad original y fotocopia legible",
            "detalle": "Debe estar vigente; el número y los datos deben coincidir con el formulario.",
            "obligatorio": True,
            "listo": bool(perfil["ci_vigente"]),
        },
        {
            "id": "medico",
            "documento": "Certificado médico de aptitud",
            "detalle": "Original emitido por un centro autorizado por SEGIP-SEGELIC.",
            "obligatorio": True,
            "listo": bool(req["medico"]),
        },
        {
            "id": "autoescuela",
            "documento": "Certificado de aprobación de conducción",
            "detalle": "Emitido por una escuela de conducción autorizada.",
            "obligatorio": True,
            "listo": bool(req["autoescuela"]),
        },
        {
            "id": "antecedentes",
            "documento": "Certificado de antecedentes 3 en 1",
            "detalle": "FELCC, FELCN y Tránsito, con fotografía 4×4 de fondo rojo.",
            "obligatorio": True,
            "listo": bool(req["antecedentes"]),
        },
        {
            "id": "deposito",
            "documento": "Comprobante de depósito del arancel",
            "detalle": "Original de Banco Unión o constancia de Pago QR SEGIP.",
            "obligatorio": True,
            "listo": bool(req["deposito"]),
        },
        {
            "id": "copias",
            "documento": "Copias de respaldo y fotografía 4×4 adicional",
            "detalle": "Recomendado por el protocolo de revisión integral para evitar rechazos.",
            "obligatorio": False,
            "listo": genes["g6"] == 3,
        },
    ]

    riesgo = r1(100.0 - individuo["subpuntajes"]["A"])
    if riesgo <= 12:
        nivel = "bajo"
    elif riesgo <= 25:
        nivel = "medio"
    else:
        nivel = "alto"

    advertencias: list[str] = list(individuo.get("invalidos", []))
    if genes["g6"] == 0:
        advertencias.append("No se programó una revisión previa de la carpeta documental.")
    if not req["autoescuela"] and genes["g5"] == 0:
        advertencias.append(
            "El plan asume rendición directa sin curso: la probabilidad de aprobación es baja."
        )
    if genes["sede"]["id"] != perfil["zona"] and m["viaje_sede_min"] >= 45:
        advertencias.append(
            "La sede elegida está lejos de la zona de residencia; evalúe el tiempo y costo de traslado."
        )

    return {
        "cromosoma": individuo["cromosoma"],
        "apto": individuo["valido"],
        "secuencia": genes["secuencia"]["etiqueta"],
        "sede": {
            **genes["sede"],
            "espera_estimada_min": int(round(m["espera_sede_min"])),
            "viaje_min": m["viaje_sede_min"],
            "costo_viaje_ida": kb.costo_viaje_sede(perfil["zona"], genes["sede"]["id"]),
        },
        "franja": genes["franja"],
        "pago": genes["pago"],
        "preparacion": genes["preparacion"],
        "revision": genes["revision"],
        "pasos": pasos,
        "tiempo_total_horas": r1(m["horas"]),
        "dias_estimados": m["dias"],
        "costo_total": m["costo"],
        "costo_desglose": [d for d in m["desglose"] if d["monto"] > 0],
        "checklist": checklist,
        "riesgo": {"porcentaje": riesgo, "nivel": nivel},
        "advertencias": advertencias,
        "categoria": categoria,
        "perfil": {
            "nombre": perfil.get("nombre", ""),
            "edad": perfil["edad"],
            "zona": kb.ZONAS[perfil["zona"]]["nombre"],
            "prioridad": kb.PRIORIDADES[perfil["prioridad"]]["nombre"],
        },
        "nota": (
            "Tiempos y costos referenciales con fines académicos. "
            "Confirme aranceles y horarios vigentes en SEGIP y Banco Unión."
        ),
    }
