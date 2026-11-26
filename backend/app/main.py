"""API FastAPI del agente inteligente SEGIP-SEGELIC.

Ejecutar en desarrollo:
    uvicorn app.main:app --reload --port 8000

La documentación interactiva queda en http://localhost:8000/docs
"""

from __future__ import annotations

import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from fastapi.staticfiles import StaticFiles

from . import knowledge as kb
from .engine import optimizar
from .export import generar_csv, generar_json, generar_markdown
from .plan import construir_plan
from .schemas import ExportarRequest, OptimizarRequest, ValidarRequest
from .validation import validar_perfil

VERSION = "1.0.0"

app = FastAPI(
    title="SEGIP-AI · Planificador Evolutivo",
    description=(
        "Agente inteligente basado en un Algoritmo Genético Simple para planificar "
        "la licencia de conducir por primera vez en SEGIP-SEGELIC (La Paz / El Alto)."
    ),
    version=VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _perfil_dict(request) -> dict:
    return request.perfil.model_dump()


def _config_dict(request) -> dict:
    return request.config.model_dump()


@app.get("/api/salud")
def salud() -> dict:
    return {
        "estado": "ok",
        "servicio": "SEGIP-AI",
        "version": VERSION,
        "motor": "Algoritmo Genético Simple · cromosoma de 12 bits",
        "offline": True,
        "hora_servidor": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }


@app.get("/api/catalogo")
def catalogo() -> dict:
    return kb.catalogo_publico()


@app.post("/api/validar")
def validar(payload: ValidarRequest) -> dict:
    perfil = _perfil_dict(payload)
    return {
        "validacion": validar_perfil(perfil),
        "perfil": perfil,
    }


@app.post("/api/optimizar")
def optimizar_endpoint(payload: OptimizarRequest) -> dict:
    inicio = time.perf_counter()
    perfil = _perfil_dict(payload)
    cfg = _config_dict(payload)
    validacion = validar_perfil(perfil)

    if not validacion["habilitado"]:
        return {
            "validacion": validacion,
            "perfil": perfil,
            "config": cfg,
            "resultado": None,
            "meta": {"duracion_ms": round((time.perf_counter() - inicio) * 1000, 1)},
        }

    salida = optimizar(perfil, cfg)
    principal = salida["principal"]
    plan = construir_plan(perfil, principal["mejor"])

    resultado = {
        "modelo": principal["modelo"],
        "mejor": principal["mejor"],
        "plan": plan,
        "historial": principal["historial"],
        "evaluaciones": principal["evaluaciones"],
        "comparacion": salida["comparacion"],
        "cromosomas_iniciales": salida["cromosomas_iniciales"],
        "pesos": kb.PRIORIDADES[perfil["prioridad"]]["pesos"],
        "prioridad": kb.PRIORIDADES[perfil["prioridad"]],
        "config": cfg,
    }

    return {
        "validacion": validacion,
        "perfil": perfil,
        "config": cfg,
        "resultado": resultado,
        "meta": {
            "duracion_ms": round((time.perf_counter() - inicio) * 1000, 1),
            "motor": f"AGS · N={cfg['poblacion']} · G={cfg['generaciones']}",
            "generado": time.strftime("%Y-%m-%dT%H:%M:%S"),
        },
    }


@app.post("/api/exportar")
def exportar(payload: ExportarRequest):
    perfil = _perfil_dict(payload)
    cfg = _config_dict(payload)
    validacion = validar_perfil(perfil)
    if not validacion["habilitado"]:
        return PlainTextResponse(
            "El perfil no está habilitado para planificar. " + validacion["mensaje"],
            status_code=400,
        )

    salida = optimizar(perfil, cfg)
    principal = salida["principal"]
    resultado = {
        "modelo": principal["modelo"],
        "mejor": principal["mejor"],
        "plan": construir_plan(perfil, principal["mejor"]),
        "historial": principal["historial"],
        "evaluaciones": principal["evaluaciones"],
        "comparacion": salida["comparacion"],
        "cromosomas_iniciales": salida["cromosomas_iniciales"],
        "config": cfg,
    }

    if payload.formato == "json":
        return PlainTextResponse(generar_json(resultado), media_type="application/json")
    if payload.formato == "markdown":
        return PlainTextResponse(generar_markdown(resultado), media_type="text/markdown")
    return PlainTextResponse(generar_csv(resultado), media_type="text/csv")


@app.get("/api")
def api_info() -> dict:
    return {
        "servicio": "SEGIP-AI",
        "version": VERSION,
        "endpoints": [
            "GET /api/salud",
            "GET /api/catalogo",
            "POST /api/validar",
            "POST /api/optimizar",
            "POST /api/exportar",
        ],
        "docs": "/docs",
    }


# Servir el frontend compilado si existe (despliegue de un solo servicio).
_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if _DIST.is_dir():
    app.mount("/", StaticFiles(directory=_DIST, html=True), name="frontend")
