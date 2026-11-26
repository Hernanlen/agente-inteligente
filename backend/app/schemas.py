"""Esquemas de entrada/salida de la API (Pydantic v2)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class Requisitos(BaseModel):
    medico: bool = False
    autoescuela: bool = False
    antecedentes: bool = False
    deposito: bool = False


class Perfil(BaseModel):
    nombre: str = Field(default="", max_length=80)
    edad: int = Field(ge=15, le=90)
    ci_vigente: bool
    categoria: Literal["M", "P", "T", "A"]
    zona: Literal["centro_norte", "san_pedro", "zona_sur", "el_alto"]
    requisitos: Requisitos = Field(default_factory=Requisitos)
    prioridad: Literal["equilibrado", "tiempo", "costo", "aprobacion"] = "equilibrado"


class ConfigGA(BaseModel):
    poblacion: int = Field(default=16, ge=4, le=30)
    generaciones: int = Field(default=50, ge=5, le=60)
    pc: float = Field(default=0.80, ge=0.0, le=1.0)
    pm: float = Field(default=0.12, ge=0.0, le=0.20)
    modelo: Literal["estado_fijo", "poblacional"] = "estado_fijo"
    semilla: int = Field(default=7, ge=0, le=2_147_483_647)


class OptimizarRequest(BaseModel):
    perfil: Perfil
    config: ConfigGA = Field(default_factory=ConfigGA)


class ValidarRequest(BaseModel):
    perfil: Perfil


class ExportarRequest(BaseModel):
    perfil: Perfil
    config: ConfigGA = Field(default_factory=ConfigGA)
    formato: Literal["csv", "markdown", "json"] = "csv"
