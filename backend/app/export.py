"""Exportación de evidencia (CSV / Markdown / JSON) del plan y la convergencia."""

from __future__ import annotations

import csv
import io
import json
from typing import Any


def generar_csv(resultado: dict[str, Any]) -> str:
    salida = io.StringIO()
    escritor = csv.writer(salida)
    escritor.writerow(
        [
            "generacion",
            "max_modelo_actual",
            "promedio_modelo_actual",
            "min_modelo_actual",
            "max_estado_fijo",
            "promedio_estado_fijo",
            "max_poblacional",
            "promedio_poblacional",
        ]
    )
    historial = resultado["historial"]
    fijo = {h["generacion"]: h for h in resultado["comparacion"]["estado_fijo"]["generaciones"]}
    poblacional = {
        h["generacion"]: h for h in resultado["comparacion"]["poblacional"]["generaciones"]
    }
    for h in historial:
        gen = h["generacion"]
        escritor.writerow(
            [
                gen,
                h["max"],
                h["promedio"],
                h["min"],
                fijo.get(gen, {}).get("max", ""),
                fijo.get(gen, {}).get("promedio", ""),
                poblacional.get(gen, {}).get("max", ""),
                poblacional.get(gen, {}).get("promedio", ""),
            ]
        )
    return salida.getvalue()


def generar_markdown(resultado: dict[str, Any]) -> str:
    plan = resultado["plan"]
    mejor = resultado["mejor"]
    lineas: list[str] = []
    lineas.append("# Plan óptimo — Agente SEGIP-SEGELIC")
    lineas.append("")
    lineas.append(
        f"**Postulante:** {plan['perfil']['nombre'] or 'Sin nombre'} · "
        f"{plan['perfil']['edad']} años · {plan['perfil']['zona']}"
    )
    lineas.append(
        f"**Categoría:** {plan['categoria']['nombre']} ({plan['categoria']['id']}) · "
        f"**Prioridad:** {plan['perfil']['prioridad']}"
    )
    lineas.append("")
    lineas.append("## Resultado del Algoritmo Genético")
    lineas.append("")
    lineas.append(f"- Cromosoma óptimo: `{mejor['cromosoma']}`")
    lineas.append(f"- Idoneidad f(I): **{mejor['fitness']} / 100**")
    lineas.append(f"- Modelo de sustitución: {resultado['modelo']}")
    lineas.append(f"- Generaciones: {len(resultado['historial']) - 1}")
    lineas.append(
        f"- Subpuntajes: C={mejor['subpuntajes']['C']} · T={mejor['subpuntajes']['T']} · "
        f"E={mejor['subpuntajes']['E']} · A={mejor['subpuntajes']['A']} · "
        f"Penalización={mejor['penalizacion']}"
    )
    lineas.append("")
    lineas.append("## Hoja de ruta")
    lineas.append("")
    lineas.append("| # | Paso | Institución / lugar | Duración | Costo | Estado |")
    lineas.append("|---|------|---------------------|----------|-------|--------|")
    for paso in plan["pasos"]:
        lineas.append(
            f"| {paso['orden']} | {paso['titulo']} | {paso['institucion']} — {paso['lugar']} | "
            f"{paso['duracion_horas']} h | {paso['costo']} Bs | {paso['estado']} |"
        )
    lineas.append("")
    lineas.append(
        f"**Tiempo total estimado:** {plan['tiempo_total_horas']} h · "
        f"**Días estimados:** {plan['dias_estimados']} · "
        f"**Costo total:** {plan['costo_total']} Bs"
    )
    lineas.append("")
    lineas.append("### Desglose de costos")
    lineas.append("")
    for item in plan["costo_desglose"]:
        lineas.append(f"- {item['concepto']}: {item['monto']} Bs")
    lineas.append("")
    lineas.append("### Checklist documental")
    lineas.append("")
    for item in plan["checklist"]:
        marca = "x" if item["listo"] else " "
        lineas.append(f"- [{marca}] {item['documento']}")
    lineas.append("")
    lineas.append("## Convergencia")
    lineas.append("")
    lineas.append("| Generación | Máx | Promedio | Mín | Diversidad |")
    lineas.append("|---:|---:|---:|---:|---:|")
    for h in resultado["historial"]:
        lineas.append(
            f"| {h['generacion']} | {h['max']} | {h['promedio']} | {h['min']} | {h['diversidad']} |"
        )
    lineas.append("")
    lineas.append(f"> {plan['nota']}")
    return "\n".join(lineas) + "\n"


def generar_json(resultado: dict[str, Any]) -> str:
    return json.dumps(resultado, ensure_ascii=False, indent=2)
