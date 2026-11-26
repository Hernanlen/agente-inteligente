"""Entrada serverless para Vercel.

Vercel detecta este archivo como una función Python. El backend vive en
``backend/app``; se agrega esa carpeta al ``sys.path`` para reutilizar el
mismo motor canónico que se ejecuta en local.

La función expone la aplicación FastAPI completa, de modo que las rutas
``/api/salud``, ``/api/catalogo``, ``/api/validar``, ``/api/optimizar`` y
``/api/exportar`` funcionan igual que con uvicorn.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

from app.main import app  # noqa: E402

__all__ = ["app"]
