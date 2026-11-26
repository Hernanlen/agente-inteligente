"""Pruebas de los endpoints FastAPI.""" 

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

cliente = TestClient(app)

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
    "generaciones": 10,
    "pc": 0.8,
    "pm": 0.12,
    "modelo": "estado_fijo",
    "semilla": 7,
}


def test_salud():
    respuesta = cliente.get("/api/salud")
    assert respuesta.status_code == 200
    assert respuesta.json()["estado"] == "ok"


def test_catalogo():
    respuesta = cliente.get("/api/catalogo")
    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert datos["categorias"]["P"]["arancel"] == 225
    assert len(datos["sedes"]) == 4


def test_validar_bloquea_ci_vencida():
    respuesta = cliente.post(
        "/api/validar",
        json={"perfil": {**PERFIL, "ci_vigente": False}},
    )
    assert respuesta.status_code == 200
    assert respuesta.json()["validacion"]["habilitado"] is False


def test_optimizar_completo():
    respuesta = cliente.post(
        "/api/optimizar",
        json={"perfil": PERFIL, "config": CONFIG},
    )
    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert datos["validacion"]["habilitado"] is True
    resultado = datos["resultado"]
    assert resultado is not None
    assert len(resultado["mejor"]["cromosoma"]) == 12
    assert len(resultado["historial"]) == CONFIG["generaciones"] + 1
    assert resultado["plan"]["pasos"][-1]["clave"] == "segip"
    assert "estado_fijo" in resultado["comparacion"]


def test_optimizar_bloqueado_no_ejecuta():
    respuesta = cliente.post(
        "/api/optimizar",
        json={"perfil": {**PERFIL, "edad": 17}, "config": CONFIG},
    )
    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert datos["validacion"]["habilitado"] is False
    assert datos["resultado"] is None


def test_exportar_csv():
    respuesta = cliente.post(
        "/api/exportar",
        json={"perfil": PERFIL, "config": CONFIG, "formato": "csv"},
    )
    assert respuesta.status_code == 200
    assert "generacion,max_modelo_actual" in respuesta.text
