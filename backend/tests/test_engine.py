"""Pruebas del motor evolutivo y del plan.""" 

from __future__ import annotations

import copy

import pytest

from app.engine import crear_contexto, evaluar, optimizar
from app.plan import construir_plan
from app.validation import validar_perfil

PERFIL = {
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
}

CONFIG = {
    "poblacion": 8,
    "generaciones": 20,
    "pc": 0.8,
    "pm": 0.12,
    "modelo": "estado_fijo",
    "semilla": 7,
}


def perfil(**cambios):
    datos = copy.deepcopy(PERFIL)
    datos.update(cambios)
    return datos


def test_valida_ci_vencida_y_edad_minima():
    sin_ci = validar_perfil(perfil(ci_vigente=False))
    assert sin_ci["habilitado"] is False
    assert sin_ci["bloqueos"][0]["codigo"] == "CI_VENCIDA"

    menor = validar_perfil(perfil(edad=17))
    assert menor["habilitado"] is False
    assert any(b["codigo"] == "EDAD_MINIMA" for b in menor["bloqueos"])

    profesional_menor = validar_perfil(perfil(edad=20, categoria="A"))
    assert profesional_menor["habilitado"] is False

    habilitado = validar_perfil(perfil(edad=21, categoria="A"))
    assert habilitado["habilitado"] is True


def test_aptitud_en_rango_y_penalizaciones():
    ctx = crear_contexto(PERFIL)
    for cromosoma in range(0, 4096, 97):
        ind = evaluar(ctx, cromosoma)
        assert 1 <= ind["fitness"] <= 100

    invalido = evaluar(ctx, "111111111111")
    assert invalido["penalizacion"] == 135
    assert invalido["valido"] is False
    assert invalido["fitness"] <= 10


def test_determinismo_por_semilla():
    primera = optimizar(PERFIL, CONFIG)["principal"]
    segunda = optimizar(PERFIL, CONFIG)["principal"]
    assert primera["mejor"]["cromosoma"] == segunda["mejor"]["cromosoma"]
    assert primera["mejor"]["fitness"] == segunda["mejor"]["fitness"]
    assert [h["max"] for h in primera["historial"]] == [
        h["max"] for h in segunda["historial"]
    ]


def test_estado_fijo_no_pierde_al_mejor():
    resultado = optimizar(PERFIL, CONFIG)["principal"]
    maximos = [h["max"] for h in resultado["historial"]]
    assert all(b >= a for a, b in zip(maximos, maximos[1:]))


def test_modelo_poblacional_tambien_evoluciona():
    cfg = dict(CONFIG, modelo="poblacional")
    resultado = optimizar(PERFIL, cfg)["principal"]
    assert resultado["modelo"] == "poblacional"
    assert len(resultado["historial"]) == CONFIG["generaciones"] + 1
    assert resultado["mejor"]["fitness"] > 50


def test_plan_coherente():
    resultado = optimizar(PERFIL, CONFIG)["principal"]
    plan = construir_plan(PERFIL, resultado["mejor"])

    assert plan["cromosoma"] == resultado["mejor"]["cromosoma"]
    assert len(plan["pasos"]) == len(plan["pasos"])
    assert plan["pasos"][-1]["clave"] == "segip"
    assert plan["costo_total"] == sum(item["monto"] for item in plan["costo_desglose"])
    assert plan["tiempo_total_horas"] > 0
    assert 1 <= plan["dias_estimados"] <= 7
    assert len(plan["checklist"]) == 6
    assert plan["riesgo"]["nivel"] in {"bajo", "medio", "alto"}


def test_pesos_de_prioridad_y_costo():
    from app.knowledge import PRIORIDADES

    for prioridad in PRIORIDADES.values():
        assert abs(sum(prioridad["pesos"].values()) - 1.0) < 1e-9

    assert PRIORIDADES["costo"]["pesos"]["E"] > PRIORIDADES["equilibrado"]["pesos"]["E"]
    assert PRIORIDADES["tiempo"]["pesos"]["T"] > PRIORIDADES["equilibrado"]["pesos"]["T"]
    assert PRIORIDADES["aprobacion"]["pesos"]["A"] > PRIORIDADES["equilibrado"]["pesos"]["A"]

    barato = optimizar(perfil(prioridad="costo"), CONFIG)["principal"]["mejor"]
    rapido = optimizar(perfil(prioridad="tiempo"), CONFIG)["principal"]["mejor"]
    plan_barato = construir_plan(perfil(prioridad="costo"), barato)
    plan_rapido = construir_plan(perfil(prioridad="tiempo"), rapido)
    assert plan_barato["costo_total"] <= plan_rapido["costo_total"] + 30


@pytest.mark.parametrize("categoria,edad", [("M", 18), ("P", 18), ("T", 21), ("A", 21)])
def test_categorias_habilitadas(categoria, edad):
    resultado = validar_perfil(perfil(categoria=categoria, edad=edad))
    assert resultado["habilitado"] is True
