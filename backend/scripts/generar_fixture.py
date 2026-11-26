"""Genera un fixture de paridad Python ↔ TypeScript para el motor genético.

Uso:
    python scripts/generar_fixture.py

El test `frontend/src/lib/engine.test.ts` ejecuta los mismos casos con el
motor TypeScript y compara cromosomas, aptitudes, ruleta e historial.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "backend"))

from app.engine import optimizar  # noqa: E402
from app.plan import construir_plan  # noqa: E402
from app.validation import validar_perfil  # noqa: E402

CASOS = [
    {
        "nombre": "Categoría P, Zona Sur, sin requisitos, equilibrado",
        "perfil": {
            "nombre": "Hernán Laruta",
            "edad": 20,
            "ci_vigente": True,
            "categoria": "P",
            "zona": "zona_sur",
            "requisitos": {
                "medico": False,
                "autoescuela": False,
                "antecedentes": False,
                "deposito": False,
            },
            "prioridad": "equilibrado",
        },
        "config": {
            "poblacion": 8,
            "generaciones": 20,
            "pc": 0.8,
            "pm": 0.12,
            "modelo": "estado_fijo",
            "semilla": 7,
        },
    },
    {
        "nombre": "Categoría M, Centro/Norte, requisitos parciales, menor costo",
        "perfil": {
            "nombre": "María Quispe",
            "edad": 19,
            "ci_vigente": True,
            "categoria": "M",
            "zona": "centro_norte",
            "requisitos": {
                "medico": True,
                "autoescuela": False,
                "antecedentes": False,
                "deposito": True,
            },
            "prioridad": "costo",
        },
        "config": {
            "poblacion": 8,
            "generaciones": 20,
            "pc": 0.8,
            "pm": 0.12,
            "modelo": "poblacional",
            "semilla": 11,
        },
    },
]


def compactar_historial(historial: list[dict]) -> list[dict]:
    return [
        {
            "generacion": h["generacion"],
            "max": h["max"],
            "promedio": h["promedio"],
            "min": h["min"],
            "diversidad": h["diversidad"],
            "poblacion": [
                {
                    "cromosoma": ind["cromosoma"],
                    "fitness": ind["fitness"],
                    "ruleta": ind["ruleta"],
                }
                for ind in h["poblacion"]
            ],
            "operacion": h["operacion"],
        }
        for h in historial
    ]


def main() -> None:
    casos = []
    for caso in CASOS:
        perfil = caso["perfil"]
        cfg = caso["config"]
        validacion = validar_perfil(perfil)
        salida = optimizar(perfil, cfg)
        principal = salida["principal"]
        plan = construir_plan(perfil, principal["mejor"])
        casos.append(
            {
                **caso,
                "esperado": {
                    "validacion_habilitado": validacion["habilitado"],
                    "mejor": principal["mejor"],
                    "historial": compactar_historial(principal["historial"]),
                    "comparacion": salida["comparacion"],
                    "plan": {
                        "cromosoma": plan["cromosoma"],
                        "tiempo_total_horas": plan["tiempo_total_horas"],
                        "dias_estimados": plan["dias_estimados"],
                        "costo_total": plan["costo_total"],
                        "pasos": [p["clave"] for p in plan["pasos"]],
                        "riesgo": plan["riesgo"],
                    },
                },
            }
        )

    destino = RAIZ / "shared" / "parity_fixture.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(
        json.dumps({"casos": casos}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Escrito: {destino} ({destino.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
