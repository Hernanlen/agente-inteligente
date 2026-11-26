"""Exporta la base de conocimiento a JSON para el frontend offline.

Uso:
    python scripts/exportar_catalogo.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "backend"))

from app.knowledge import catalogo_publico  # noqa: E402


def main() -> None:
    datos = catalogo_publico()
    destinos = [
        RAIZ / "frontend" / "src" / "lib" / "catalogo.json",
        RAIZ / "shared" / "catalogo.json",
    ]
    for destino in destinos:
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(
            json.dumps(datos, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Escrito: {destino}")


if __name__ == "__main__":
    main()
