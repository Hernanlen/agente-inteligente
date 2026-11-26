"""Motor del Algoritmo Genético Simple aplicado al trámite SEGIP-SEGELIC.

Implementa de forma explícita las cuatro fases del diseño:

1. Codificación / decodificación de cromosomas binarios de longitud 12.
2. Evaluación de la idoneidad f(I) y selección por Rueda de la Ruleta.
3. Modificación: cruce puntual (1-point) y mutación bit a bit.
4. Sustitución: estado fijo (2 mejores → 2 hijos reemplazan a los 2 peores)
   o modelo poblacional (los hijos reemplazan a los padres).

El generador pseudoaleatorio Mulberry32 está replicado en TypeScript para que
el modo offline del navegador produzca exactamente los mismos resultados.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

from . import knowledge as kb

BITS = 12
GENES = ((0, 2), (2, 4), (4, 6), (6, 8), (8, 10), (10, 12))
MASCARA = (1 << BITS) - 1


# ---------------------------------------------------------------------------
# Utilidades numéricas y RNG determinista
# ---------------------------------------------------------------------------
def clamp(valor: float, minimo: float, maximo: float) -> float:
    return max(minimo, min(maximo, valor))


def r1(valor: float) -> float:
    """Redondeo a un decimal (mismo comportamiento que el frontend)."""
    return math.floor(valor * 10 + 0.5) / 10


def decimas(valor: float) -> int:
    """Devuelve el valor redondeado a décimas como entero (aritmética exacta)."""
    return math.floor(valor * 10 + 0.5)


class Mulberry32:
    """PRNG de 32 bits idéntico al usado por el frontend TypeScript."""

    def __init__(self, semilla: int) -> None:
        self.estado = semilla & 0xFFFFFFFF

    def siguiente(self) -> float:
        self.estado = (self.estado + 0x6D2B79F5) & 0xFFFFFFFF
        t = self.estado
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t ^ ((t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        t = (t ^ (t >> 14)) & 0xFFFFFFFF
        return t / 4294967296.0

    def entero(self, limite: int) -> int:
        return int(self.siguiente() * limite)


# ---------------------------------------------------------------------------
# Decodificación
# ---------------------------------------------------------------------------
def bits_de(cromosoma: int) -> str:
    return format(cromosoma & MASCARA, f"0{BITS}b")


def valor_de(bits: str, indice_gen: int) -> int:
    inicio, fin = GENES[indice_gen]
    return int(bits[inicio:fin], 2)


def decodificar(bits: str) -> dict[str, Any]:
    g1, g2, g3, g4, g5, g6 = (valor_de(bits, i) for i in range(6))
    seq = kb.SECUENCIAS[f"{g1:02b}"]
    sede_id = kb.SEDE_POR_GEN[g2]
    sede = kb.SEDES[sede_id]
    franja = kb.FRANJAS[f"{g3:02b}"]
    pago = kb.PAGOS[f"{g4:02b}"]
    prep = kb.PREPARACION[f"{g5:02b}"]
    rev = kb.REVISION[f"{g6:02b}"]
    return {
        "g1": g1,
        "g2": g2,
        "g3": g3,
        "g4": g4,
        "g5": g5,
        "g6": g6,
        "secuencia": seq,
        "sede_id": sede_id,
        "sede": sede,
        "franja": franja,
        "pago": pago,
        "preparacion": prep,
        "revision": rev,
        "genes": [
            {
                "gen": 1,
                "nombre": "Secuencia previa",
                "bits": bits[0:2],
                "valor": g1,
                "etiqueta": seq["etiqueta"],
            },
            {
                "gen": 2,
                "nombre": "Sede SEGIP",
                "bits": bits[2:4],
                "valor": g2,
                "etiqueta": f"{sede['nombre']} — {sede['direccion']}",
            },
            {
                "gen": 3,
                "nombre": "Franja horaria",
                "bits": bits[4:6],
                "valor": g3,
                "etiqueta": franja["etiqueta"],
            },
            {
                "gen": 4,
                "nombre": "Modalidad de pago",
                "bits": bits[6:8],
                "valor": g4,
                "etiqueta": pago["etiqueta"],
            },
            {
                "gen": 5,
                "nombre": "Preparación de conducción",
                "bits": bits[8:10],
                "valor": g5,
                "etiqueta": prep["etiqueta"],
            },
            {
                "gen": 6,
                "nombre": "Revisión documental",
                "bits": bits[10:12],
                "valor": g6,
                "etiqueta": rev["etiqueta"],
            },
        ],
    }


# ---------------------------------------------------------------------------
# Métricas del plan (tiempo, costo, desglose)
# ---------------------------------------------------------------------------
def metricas(perfil: dict, genes: dict) -> dict[str, Any]:
    req = perfil["requisitos"]
    categoria = kb.CATEGORIAS[perfil["categoria"]]
    sede = genes["sede"]
    franja = genes["franja"]
    pago = genes["pago"]
    prep = genes["preparacion"]
    rev = genes["revision"]
    zona = perfil["zona"]

    pend_medico = not req["medico"]
    pend_auto = not req["autoescuela"]
    pend_ante = not req["antecedentes"]
    pend_banco = not req["deposito"]

    espera_sede = sede["espera_base_min"] * franja["factor_congestion"]
    minutos_viaje_sede = kb.DISTANCIAS[zona][sede["id"]]

    horas = 0.0
    viajes_locales = 0
    if pend_medico:
        horas += kb.HORAS_MEDICO + kb.HORAS_VIAJE_LOCAL
        viajes_locales += 2
    if pend_auto:
        horas += prep["horas"]
        viajes_locales += 2
    if pend_ante:
        horas += kb.HORAS_ANTECEDENTES + kb.HORAS_VIAJE_LOCAL
        viajes_locales += 2
    if pend_banco:
        if genes["g4"] == 2:
            horas += pago["espera_min"] / 60.0
        else:
            horas += pago["espera_min"] / 60.0 + kb.HORAS_VIAJE_LOCAL
            viajes_locales += 2
    horas += rev["horas"]
    horas += kb.HORAS_SEGIP + espera_sede / 60.0 + (2 * minutos_viaje_sede) / 60.0

    # La formación de autoescuela se cursa en paralelo a otros hitos: se reporta
    # en el tiempo total, pero no se compara con la congestión del SEGIP.
    horas_formacion = prep["horas"] if (pend_auto and prep["valido"]) else 0.0
    horas_gestion = horas - horas_formacion

    dias = genes["secuencia"]["dias"]
    if req["medico"]:
        dias -= 1
    if req["autoescuela"]:
        dias -= 2
    if req["antecedentes"]:
        dias -= 1
    if req["deposito"]:
        dias -= 1
    dias = max(1, dias)

    # Costos directos
    costo_arancel = categoria["arancel"] if pend_banco else 0
    costo_antecedentes = kb.COSTO_ANTECEDENTES if pend_ante else 0
    costo_medico = kb.COSTO_MEDICO if pend_medico else 0
    costo_autoescuela = prep["costo"] if (pend_auto and prep["valido"]) else 0
    costo_revision = rev["costo"]

    costo_transporte = viajes_locales * kb.COSTO_VIAJE_LOCAL
    costo_transporte += 2 * kb.costo_viaje_sede(zona, sede["id"])

    costo_total = (
        costo_arancel
        + costo_antecedentes
        + costo_medico
        + costo_autoescuela
        + costo_revision
        + costo_transporte
    )

    desglose = [
        {"concepto": "Arancel SEGIP", "monto": costo_arancel},
        {"concepto": "Antecedentes policiales", "monto": costo_antecedentes},
        {"concepto": "Certificado médico", "monto": costo_medico},
        {"concepto": "Autoescuela", "monto": costo_autoescuela},
        {"concepto": "Revisión y copias", "monto": costo_revision},
        {"concepto": "Transporte", "monto": costo_transporte},
    ]

    return {
        "horas": horas,
        "horas_gestion": horas_gestion,
        "dias": dias,
        "costo": costo_total,
        "costo_transporte": costo_transporte,
        "espera_sede_min": espera_sede,
        "viaje_sede_min": minutos_viaje_sede,
        "desglose": desglose,
    }


# ---------------------------------------------------------------------------
# Contexto: pesos del perfil y referencias de normalización
# ---------------------------------------------------------------------------
@dataclass
class Contexto:
    perfil: dict
    categoria: dict
    pesos: dict[str, float]
    min_horas: float
    max_horas: float
    min_costo: float
    max_costo: float


def crear_contexto(perfil: dict) -> Contexto:
    """Calcula los rangos factibles de tiempo y costo para el perfil.

    Se recorren los 1.728 genotipos válidos (sin genes 11) para normalizar
    T(I) y E(I) en [0, 100]. Así la escala se adapta a la categoría, la zona
    y los requisitos ya cumplidos por el postulante.
    """
    horas_validas: list[float] = []
    costos_validos: list[float] = []
    for cromosoma in range(1 << BITS):
        genes = decodificar(bits_de(cromosoma))
        if not (genes["secuencia"]["valido"] and genes["pago"]["valido"] and genes["preparacion"]["valido"]):
            continue
        m = metricas(perfil, genes)
        horas_validas.append(m["horas_gestion"])
        costos_validos.append(float(m["costo"]))

    prioridad = kb.PRIORIDADES[perfil["prioridad"]]
    return Contexto(
        perfil=perfil,
        categoria=kb.CATEGORIAS[perfil["categoria"]],
        pesos=prioridad["pesos"],
        min_horas=min(horas_validas),
        max_horas=max(horas_validas),
        min_costo=min(costos_validos),
        max_costo=max(costos_validos),
    )


def _normalizar(valor: float, minimo: float, maximo: float, exponente: float = 0.72) -> float:
    if maximo <= minimo:
        return 100.0
    x = clamp((maximo - valor) / (maximo - minimo), 0.0, 1.0)
    return 100.0 * (x**exponente)


# ---------------------------------------------------------------------------
# Fase 2 — Evaluación de la idoneidad f(I)
# ---------------------------------------------------------------------------
def evaluar(ctx: Contexto, cromosoma: int | str) -> dict[str, Any]:
    bits = bits_de(cromosoma) if isinstance(cromosoma, int) else cromosoma
    genes = decodificar(bits)
    perfil = ctx.perfil
    req = perfil["requisitos"]

    invalidos: list[str] = []
    if not genes["secuencia"]["valido"]:
        invalidos.append("Gen 1: presentación directa sin requisitos")
    if not genes["pago"]["valido"]:
        invalidos.append("Gen 4: omisión del pago de arancel")
    if not genes["preparacion"]["valido"]:
        invalidos.append("Gen 5: ausencia de certificación de autoescuela")
    penalizacion = 45.0 * len(invalidos)

    m = metricas(perfil, genes)

    # C — Cumplimiento normativo
    c = 100.0
    if not genes["secuencia"]["valido"]:
        c = 10.0
    if not genes["pago"]["valido"]:
        c -= 30.0
    if not genes["preparacion"]["valido"]:
        c -= 30.0
    if ctx.categoria["edad_minima"] > perfil["edad"]:
        c -= 40.0
    c = clamp(c, 0.0, 100.0)

    # T — Eficiencia temporal: 100 para el plan con menor tiempo de gestión,
    # descontando 7.5 puntos por cada hora adicional (esperas, traslados, revisión).
    t = clamp(100.0 - (m["horas_gestion"] - ctx.min_horas) * 7.5, 0.0, 100.0)

    # E — Eficiencia económica: 100 para el plan más económico del perfil,
    # con una pendiente suave de 6 puntos por cada 100 Bs adicionales.
    e = clamp(100.0 - (m["costo"] - ctx.min_costo) * 0.06, 0.0, 100.0)

    # A — Probabilidad de aprobación / integridad documental
    if req["autoescuela"]:
        aprob_prep = 92.0
    else:
        aprob_prep = float(genes["preparacion"]["aprobacion"])

    if req["deposito"]:
        factor_pago = 90.0
    elif genes["g4"] == 2:
        factor_pago = 100.0
    elif genes["g4"] == 1:
        factor_pago = 85.0
    elif genes["g4"] == 0:
        factor_pago = 75.0
    else:
        factor_pago = 20.0

    a = (
        0.40 * aprob_prep
        + 0.35 * genes["revision"]["aprobacion"]
        + 0.10 * genes["franja"]["aprobacion"]
        + 0.10 * genes["sede"]["calidad"]
        + 0.05 * factor_pago
    )
    a = clamp(a, 0.0, 100.0)

    # Aritmética entera en décimas para que Python y TypeScript coincidan
    # bit a bit, incluso en los bordes de redondeo.
    c10 = int(round(c * 10))
    t10 = clamp(float(decimas(t)), 0, 1000)
    e10 = clamp(float(decimas(e)), 0, 1000)
    a100 = int(
        40 * aprob_prep
        + 35 * genes["revision"]["aprobacion"]
        + 10 * genes["franja"]["aprobacion"]
        + 10 * genes["sede"]["calidad"]
        + 5 * factor_pago
    )
    a10 = clamp(float(math.floor((a100 + 5) / 10)), 0, 1000)

    w_int = {clave: int(round(valor * 100)) for clave, valor in ctx.pesos.items()}
    bruto = (
        w_int["C"] * c10
        + w_int["T"] * t10
        + w_int["E"] * e10
        + w_int["A"] * a10
        - int(penalizacion) * 1000
    )
    fitness_decimas = clamp(math.floor((bruto + 50) / 100), 10, 1000)
    fitness = fitness_decimas / 10

    return {
        "cromosoma": bits,
        "genes": genes["genes"],
        "fitness": fitness,
        "subpuntajes": {"C": c10 / 10, "T": t10 / 10, "E": e10 / 10, "A": a10 / 10},
        "penalizacion": penalizacion,
        "valido": len(invalidos) == 0,
        "invalidos": invalidos,
        "ruleta": 0.0,
    }


def compactar(individuo: dict) -> dict:
    """Versión liviana para las instantáneas de población (el frontend
    decodifica los genes localmente a partir del cromosoma)."""
    return {
        "cromosoma": individuo["cromosoma"],
        "fitness": individuo["fitness"],
        "subpuntajes": individuo["subpuntajes"],
        "penalizacion": individuo["penalizacion"],
        "valido": individuo["valido"],
        "ruleta": individuo["ruleta"],
    }


# ---------------------------------------------------------------------------
# Fase 2 — Selección por Rueda de la Ruleta
# ---------------------------------------------------------------------------
def seleccionar_ruleta(poblacion: list[dict], rng: Mulberry32) -> dict:
    total = sum(int(round(ind["fitness"] * 10)) for ind in poblacion)
    if total <= 0:
        return poblacion[rng.entero(len(poblacion))]
    objetivo = rng.siguiente() * total
    acumulado = 0
    for ind in poblacion:
        acumulado += int(round(ind["fitness"] * 10))
        if objetivo <= acumulado:
            return ind
    return poblacion[-1]


# ---------------------------------------------------------------------------
# Fase 3 — Cruce puntual + mutación bit a bit
# ---------------------------------------------------------------------------
def reproducir(padre1: dict, padre2: dict, cfg: dict, rng: Mulberry32) -> dict[str, Any]:
    s1 = padre1["cromosoma"]
    s2 = padre2["cromosoma"]
    corte: int | None = None

    if rng.siguiente() < cfg["pc"]:
        corte = 2 + rng.entero(9)  # k ∈ [2, 10]
        hijo1_base = s1[:corte] + s2[corte:]
        hijo2_base = s2[:corte] + s1[corte:]
    else:
        hijo1_base, hijo2_base = s1, s2

    def mutar(cadena: str, numero_individuo: int) -> tuple[str, list[dict]]:
        bits = list(cadena)
        eventos: list[dict] = []
        for i in range(BITS):
            if rng.siguiente() < cfg["pm"]:
                antes = bits[i]
                bits[i] = "1" if antes == "0" else "0"
                eventos.append(
                    {
                        "individuo": numero_individuo,
                        "bit": i + 1,
                        "antes": antes,
                        "despues": bits[i],
                    }
                )
        return "".join(bits), eventos

    hijo1, mutaciones1 = mutar(hijo1_base, 1)
    hijo2, mutaciones2 = mutar(hijo2_base, 2)

    return {
        "padre1": s1,
        "padre2": s2,
        "corte": corte,
        "hijo1_base": hijo1_base,
        "hijo2_base": hijo2_base,
        "hijo1": hijo1,
        "hijo2": hijo2,
        "mutaciones": mutaciones1 + mutaciones2,
        "fitness_padres": [padre1["fitness"], padre2["fitness"]],
    }


def _ordenar_poblacion(poblacion: list[dict]) -> list[dict]:
    """Ordena de mayor a menor aptitud (estable, igual que el frontend)."""
    return sorted(poblacion, key=lambda ind: -ind["fitness"])


def _estadisticas(poblacion: list[dict]) -> dict[str, float]:
    aptitudes = [int(round(ind["fitness"] * 10)) for ind in poblacion]
    return {
        "max": max(aptitudes) / 10,
        "promedio": r1(sum(aptitudes) / (10 * len(aptitudes))),
        "min": min(aptitudes) / 10,
        "diversidad": len({ind["cromosoma"] for ind in poblacion}),
    }


def _asignar_ruleta(poblacion: list[dict]) -> None:
    total = sum(int(round(ind["fitness"] * 10)) for ind in poblacion)
    for ind in poblacion:
        if total > 0:
            decimas_ind = int(round(ind["fitness"] * 10))
            ind["ruleta"] = r1((decimas_ind / total) * 1000) / 10
        else:
            ind["ruleta"] = 0.0


def _instantanea(generacion: int, poblacion: list[dict], operacion: dict | None) -> dict:
    stats = _estadisticas(poblacion)
    return {
        "generacion": generacion,
        "max": stats["max"],
        "promedio": stats["promedio"],
        "min": stats["min"],
        "diversidad": stats["diversidad"],
        "poblacion": [compactar(ind) for ind in poblacion],
        "operacion": operacion,
    }


# ---------------------------------------------------------------------------
# Ejecución completa
# ---------------------------------------------------------------------------
def _nueva_poblacion(n: int, rng: Mulberry32) -> list[int]:
    return [rng.entero(1 << BITS) for _ in range(n)]


def ejecutar_modelo(
    perfil: dict,
    cfg: dict,
    modelo: str,
    cromosomas_iniciales: list[int],
) -> dict[str, Any]:
    ctx = crear_contexto(perfil)
    rng = Mulberry32(cfg["semilla"] + 1)
    poblacion = [evaluar(ctx, c) for c in cromosomas_iniciales]
    _asignar_ruleta(poblacion)
    evaluaciones = len(poblacion)

    mejor_global = max(poblacion, key=lambda ind: ind["fitness"])
    historial = [_instantanea(0, poblacion, None)]

    for generacion in range(1, cfg["generaciones"] + 1):
        operacion: dict | None = None

        if modelo == "estado_fijo":
            ordenados = _ordenar_poblacion(poblacion)
            padre1, padre2 = ordenados[0], ordenados[1]
            op = reproducir(padre1, padre2, cfg, rng)
            hijo1 = evaluar(ctx, op["hijo1"])
            hijo2 = evaluar(ctx, op["hijo2"])
            evaluaciones += 2

            peores = sorted(poblacion, key=lambda ind: ind["fitness"])[:2]
            ids_peores = {id(ind) for ind in peores}
            poblacion = [ind for ind in poblacion if id(ind) not in ids_peores]
            poblacion.extend([hijo1, hijo2])

            op["fitness_hijos"] = [hijo1["fitness"], hijo2["fitness"]]
            operacion = op
        else:
            nuevos: list[dict] = []
            operaciones: list[dict] = []
            for _ in range(len(poblacion) // 2):
                padre1 = seleccionar_ruleta(poblacion, rng)
                padre2 = seleccionar_ruleta(poblacion, rng)
                op = reproducir(padre1, padre2, cfg, rng)
                hijo1 = evaluar(ctx, op["hijo1"])
                hijo2 = evaluar(ctx, op["hijo2"])
                evaluaciones += 2
                op["fitness_hijos"] = [hijo1["fitness"], hijo2["fitness"]]
                operaciones.append(op)
                nuevos.extend([hijo1, hijo2])

            if len(poblacion) % 2 == 1:
                nuevos.append(seleccionar_ruleta(poblacion, rng))

            poblacion = nuevos[: len(poblacion)]
            operacion = max(
                operaciones,
                key=lambda op: max(op["fitness_hijos"]),
            )

        _asignar_ruleta(poblacion)
        historial.append(_instantanea(generacion, poblacion, operacion))

        mejor_gen = max(poblacion, key=lambda ind: ind["fitness"])
        if mejor_gen["fitness"] > mejor_global["fitness"]:
            mejor_global = mejor_gen

    return {
        "modelo": modelo,
        "mejor": mejor_global,
        "historial": historial,
        "evaluaciones": evaluaciones,
        "config": cfg,
    }


def resumen_historial(historial: list[dict]) -> dict[str, Any]:
    """Versión liviana del historial para el comparador de modelos."""
    return {
        "generaciones": [
            {
                "generacion": h["generacion"],
                "max": h["max"],
                "promedio": h["promedio"],
                "min": h["min"],
                "diversidad": h["diversidad"],
            }
            for h in historial
        ],
        "mejor": historial[-1]["max"],
        "promedio_final": historial[-1]["promedio"],
    }


def optimizar(perfil: dict, cfg: dict) -> dict[str, Any]:
    """Ejecuta el modelo elegido y, opcionalmente, el comparativo."""
    rng_inicial = Mulberry32(cfg["semilla"])
    iniciales = _nueva_poblacion(cfg["poblacion"], rng_inicial)

    principal = ejecutar_modelo(perfil, cfg, cfg["modelo"], iniciales)
    otro_modelo = "poblacional" if cfg["modelo"] == "estado_fijo" else "estado_fijo"
    comparativo = ejecutar_modelo(perfil, cfg, otro_modelo, iniciales)

    return {
        "principal": principal,
        "comparacion": {
            "estado_fijo": resumen_historial(
                principal["historial"] if cfg["modelo"] == "estado_fijo" else comparativo["historial"]
            ),
            "poblacional": resumen_historial(
                principal["historial"] if cfg["modelo"] == "poblacional" else comparativo["historial"]
            ),
            "semilla": cfg["semilla"],
        },
        "cromosomas_iniciales": [bits_de(c) for c in iniciales],
    }
