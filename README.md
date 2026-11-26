# SEGIP·AI — Planificador Evolutivo de Licencia de Conducir

Agente inteligente basado en **Algoritmos Genéticos** para planificar el trámite de la
licencia de conducir por primera vez en **SEGIP-SEGELIC** (La Paz / El Alto, Bolivia).

El sistema convierte seis decisiones del trámite en un cromosoma de 12 bits, evalúa cada
plan con una función de idoneidad `f(I)` y evoluciona la población mediante selección por
ruleta, cruce de un punto y mutación bit a bit. El resultado es una hoja de ruta con sede,
franja horaria, modalidad de pago, tiempos, costos, checklist documental y evidencia
exportable.

> Trabajo académico de Inteligencia Artificial · Universidad Mayor de San Andrés (UMSA).
> Tiempos, aranceles y requisitos son referenciales: confirme la normativa vigente en SEGIP
> y Banco Unión antes de realizar el trámite.

## Sitio publicado

La versión pública (modo offline, sin backend) está publicada en GitHub Pages:

**https://hernanlen.github.io/agente-inteligente/**

El sitio se sirve desde la rama `gh-pages`, que contiene el `index.html` autocontenido generado
por `npm run build:offline`. El código fuente completo está en la rama `main`.

---

## Contenido

- [Demostración visual](#demostración-visual)
- [Funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura)
- [Inicio rápido](#inicio-rápido)
- [Pruebas](#pruebas)
- [Diseño del algoritmo genético](#diseño-del-algoritmo-genético)
- [Base de conocimiento](#base-de-conocimiento)
- [API FastAPI](#api-fastapi)
- [Compilación y despliegue gratuito](#compilación-y-despliegue-gratuito)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Determinismo y paridad Python ↔ TypeScript](#determinismo-y-paridad-python--typescript)

---

## Demostración visual

| Inicio y pre-validación | Hoja de ruta óptima |
| --- | --- |
| ![Inicio](docs/01-inicio.png) | ![Hoja de ruta](docs/02-hoja-de-ruta.png) |

| Convergencia | Inspector genético |
| --- | --- |
| ![Evolución](docs/03-evolucion.png) | ![Inspector](docs/04-inspector.png) |

| Comparador de modelos | Metodología |
| --- | --- |
| ![Comparador](docs/05-comparador.png) | ![Metodología](docs/06-metodologia.png) |

---

## Funcionalidades

### Módulo 1 · Perfil y pre-validación normativa

- Edad, estado de la Cédula de Identidad, categoría (`M`, `P`, `T`, `A`) y zona de
  residencia (Centro/Norte, San Pedro/Sopocachi, Zona Sur/Irpavi, El Alto).
- Checklist de requisitos ya obtenidos: médico, autoescuela, antecedentes y depósito.
- Prioridad de optimización: equilibrado, tiempo, costo o aprobación.
- Bloqueo automático si la C.I. está vencida o si la edad no alcanza el mínimo de la
  categoría (18 años para `M`/`P`; 21 años para `T`/`A`).
- Advertencias por edad justa, requisitos pendientes o sede lejana.

### Módulo 2 · Algoritmo genético completo

- Cromosoma de **12 bits** con **6 genes de 2 bits** (4 alternativas por decisión).
- Población inicial determinista a partir de una semilla.
- Evaluación de idoneidad `f(I)` en `[1, 100]` con penalización de **45 puntos** por gen
  inválido.
- Selección por **Rueda de la Ruleta** proporcional a `f(I)`.
- **Cruce de un punto** con corte `k ∈ [2, 10]` y probabilidad `p_c`.
- **Mutación bit a bit** con probabilidad `p_m`; el bit invertido se resalta en la interfaz.
- Dos modelos de sustitución:
  - **Estado fijo:** los 2 mejores generan 2 hijos que reemplazan a los 2 peores.
  - **Poblacional:** los hijos reemplazan a sus padres.
- Ejecución completa o **paso a paso** con reproducción automática de generaciones.
- Sliders para `N`, `G`, `p_c`, `p_m`, modelo y semilla.

### Módulo 3 · Salidas y evidencia

- **Hoja de ruta óptima** con secuencia, sede, franja, pago, preparación, revisión,
  duración, costo y documentos por paso.
- **Checklist documental interactivo** con persistencia en `localStorage`.
- **Desglose económico** por concepto y porcentaje del total.
- **Gráfica de convergencia** con máximo, promedio y mínimo por generación.
- **Inspector genético**: tabla de población con cromosoma, genes decodificados, `f(I)`,
  porcentaje de ruleta, validez y detalle del último cruce/mutación.
- **Comparador de modelos** con la misma población inicial y semilla.
- **Exportación** a JSON, CSV, Markdown e impresión / PDF con hoja de evidencia.

### Modo offline

El frontend incluye un espejo en TypeScript del motor Python. Si `/api/salud` no responde,
la aplicación activa el **motor offline** en el navegador y mantiene todas las funciones.
La compilación `build:offline` genera un **único archivo HTML** autocontenido, apto para
GitHub Pages o para abrirlo directamente desde el disco sin servidor.

---

## Arquitectura

```
┌──────────────────────────────────────────────────────────────────────┐
│  React 19 + TypeScript + Vite                                        │
│                                                                      │
│  Perfil ──► Pre-validación ──► /api/optimizar ──► Backend FastAPI    │
│                                      │                               │
│                                      └── si falla ──► Motor TS local │
│                                                          (offline)   │
│  Hoja de ruta · Checklist · Convergencia · Inspector · Comparador    │
└──────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────┐
│  Python 3 + FastAPI + Pydantic                                       │
│  knowledge.py · validation.py · engine.py · plan.py · export.py      │
│  Motor canónico del AG · API REST · servido estático opcional        │
└──────────────────────────────────────────────────────────────────────┘
```

Ambos motores comparten la misma base de conocimiento exportada a
`frontend/src/lib/catalogo.json` y se validan contra `shared/parity_fixture.json`.

---

## Inicio rápido

Requisitos: **Node.js ≥ 20**, **Python ≥ 3.11**.

### 1. Backend FastAPI

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --reload --port 8000
```

- API: <http://127.0.0.1:8000/api>
- Documentación interactiva: <http://127.0.0.1:8000/docs>
- Salud: <http://127.0.0.1:8000/api/salud>

### 2. Frontend React

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abrir <http://127.0.0.1:5173>. Vite redirige `/api` al backend en el puerto 8000.

### 3. Build de producción en un solo servicio

```bash
cd frontend
npm run build          # genera frontend/dist
```

Con el backend en ejecución, FastAPI sirve el frontend compilado en
<http://127.0.0.1:8000/>.

### 4. Build offline de un solo archivo

```bash
cd frontend
npm run build:offline  # genera frontend/dist-offline/index.html
```

Abrir `frontend/dist-offline/index.html` directamente en el navegador. No requiere
servidor ni conexión: el motor genético se ejecuta en el cliente.

---

## Pruebas

### Backend

```bash
cd backend
.venv/bin/python -m pytest -q
```

Cubre pre-validación, rangos de aptitud, penalizaciones, determinismo por semilla,
convergencia del modelo de estado fijo, coherencia del plan, categorías y endpoints.

### Frontend / paridad

```bash
cd frontend
npm test
```

`src/lib/engine.test.ts` compara el motor TypeScript contra el fixture generado por
Python (`shared/parity_fixture.json`): mejor individuo, historial completo, poblaciones,
operaciones de cruce/mutación y plan decodificado.

### Regenerar datos derivados

```bash
cd backend
.venv/bin/python scripts/exportar_catalogo.py   # catalogo.json (frontend + shared)
.venv/bin/python scripts/generar_fixture.py     # parity_fixture.json
```

---

## Diseño del algoritmo genético

### Codificación

| Gen | Decisión | Alternativas (2 bits) |
| --- | --- | --- |
| 1 | Secuencia previa | directa / médico→autoescuela / autoescuela→médico / integral |
| 2 | Sede SEGIP | Norte / San Pedro / Irpavi / El Alto |
| 3 | Franja horaria | 07:00 / 09:00 / 11:00 / 13:00 |
| 4 | Modalidad de pago | ventanilla / kiosco / QR / sin pago (inválido) |
| 5 | Preparación | curso mínimo / intensivo / integral / sin curso (inválido) |
| 6 | Revisión documental | sin revisión / básica / estándar / integral |

`L = 12` bits → `2^12 = 4.096` planes posibles.

### Función de idoneidad

```
f(I) = w_C·C + w_T·T + w_E·E + w_A·A − 45·k
```

- `C` cumplimiento normativo.
- `T = clamp(100 − (horas_gestión − mínimo)·7.5, 0, 100)`.
- `E = clamp(100 − (costo − mínimo)·0.06, 0, 100)`.
- `A = 0.40·preparación + 0.35·revisión + 0.10·franja + 0.10·sede + 0.05·pago`.
- `k` = número de genes inválidos (Gen 1, Gen 4 o Gen 5).
- Los subpuntajes se redondean a un decimal antes de ponderar.

Pesos por prioridad:

| Prioridad | C | T | E | A |
| --- | ---: | ---: | ---: | ---: |
| Equilibrado | 0.40 | 0.25 | 0.15 | 0.20 |
| Tiempo | 0.35 | 0.40 | 0.10 | 0.15 |
| Costo | 0.35 | 0.15 | 0.35 | 0.15 |
| Aprobación | 0.35 | 0.15 | 0.10 | 0.40 |

### Operadores

- **Selección:** ruleta proporcional a `f(I)`.
- **Cruce:** un punto, `k = 2 + floor(r·9)`, con probabilidad `p_c`.
- **Mutación:** cada bit se invierte con probabilidad `p_m`.
- **Reemplazo:** estado fijo (2 mejores → 2 hijos reemplazan a los 2 peores) o
  poblacional (hijos reemplazan a sus padres).
- **Elitismo:** el mejor individuo histórico se conserva como resultado global.

### Valores por defecto

`N = 16`, `G = 50`, `p_c = 0.8`, `p_m = 0.12`, semilla `7`, modelo `estado_fijo`.
Con el caso de ejemplo (categoría P, Zona Sur, prioridad equilibrada) el agente converge a
`f(I) = 94.0` con sede Irpavi, franja 07:00–09:00, pago QR, capacitación integral y
revisión completa.

---

## Base de conocimiento

### Categorías y aranceles

| Categoría | Vehículo | Edad mínima | Arancel |
| --- | --- | ---: | ---: |
| M | Motocicletas | 18 | 80 Bs |
| P | Automóviles de uso privado | 18 | 225 Bs |
| T | Maquinaria y vehículos especiales | 21 | 80 Bs |
| A | Transporte público y carga | 21 | 225 Bs |

### Sedes SEGIP

| Sede | Dirección | Espera base | Calidad |
| --- | --- | ---: | ---: |
| Zona Norte | Calle Bolivia esq. Av. Sucre | 35 min | 90 |
| San Pedro | Av. 20 de Octubre, Edif. Mollinedo | 45 min | 85 |
| Irpavi | Megacenter | 20 min | 95 |
| El Alto | Av. Juan Pablo II N° 200 | 30 min | 88 |

Horario de atención: **07:00 – 15:00**. La espera efectiva se multiplica por el factor de
congestión de la franja elegida (0.70×, 1.50×, 1.00×, 0.85×).

### Requisitos obligatorios

1. Cédula de Identidad vigente y fotocopia.
2. Certificado médico de aptitud (50 Bs referenciales).
3. Certificado de aprobación de autoescuela.
4. Certificado de antecedentes 3 en 1 (150 Bs referenciales).
5. Constancia de depósito del arancel (80 o 225 Bs según categoría).

### Costos y tiempos modelados

- Certificado médico: 2 h + 0.5 h de viaje local.
- Antecedentes 3 en 1: 2.5 h + 0.5 h de viaje local.
- Trámite SEGIP: 2.5 h + espera en sede + viaje de ida y vuelta.
- Transporte local: 4 Bs por viaje; viaje a sede: 2 Bs + 1 Bs por cada 12 min.
- Revisión documental: según alternativa elegida (0 / 1 / 2 h).

---

## API FastAPI

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/salud` | Estado del servicio y versión. |
| `GET` | `/api/catalogo` | Base de conocimiento completa. |
| `POST` | `/api/validar` | Pre-validación del perfil. |
| `POST` | `/api/optimizar` | Ejecuta el AG y devuelve plan, historial y comparación. |
| `POST` | `/api/exportar` | Genera evidencia en `json`, `markdown` o `csv`. |
| `GET` | `/api` | Índice de endpoints. |

Ejemplo de solicitud:

```bash
curl -X POST http://127.0.0.1:8000/api/optimizar \
  -H 'Content-Type: application/json' \
  -d '{
    "perfil": {
      "nombre": "Hernán Laruta",
      "edad": 20,
      "ci_vigente": true,
      "categoria": "P",
      "zona": "zona_sur",
      "requisitos": {
        "medico": false,
        "autoescuela": false,
        "antecedentes": true,
        "deposito": false
      },
      "prioridad": "equilibrado"
    },
    "config": {
      "poblacion": 16,
      "generaciones": 50,
      "pc": 0.8,
      "pm": 0.12,
      "modelo": "estado_fijo",
      "semilla": 7
    }
  }'
```

---

## Compilación y despliegue gratuito

### GitHub Pages (modo offline, recomendado para la entrega)

El sitio público de este proyecto se publica desde la rama `gh-pages`, que contiene
únicamente el `index.html` autocontenido generado por `npm run build:offline`.
El código fuente completo vive en `main`.

Para republicar después de un cambio en el frontend:

```bash
cd frontend
npm run build:offline
cd ..
git checkout gh-pages
cp frontend/dist-offline/index.html index.html
git add index.html
git commit -m "Actualizar sitio offline"
git push origin gh-pages
git checkout main
```

En **Settings → Pages** el origen debe ser **Deploy from a branch**, rama `gh-pages`,
carpeta `/ (root)`. La aplicación funciona sin backend: el motor TypeScript se ejecuta
en el navegador.

El archivo `.github/workflows/pages.yml` se conserva en la carpeta local como alternativa
de CI (compila y publica automáticamente). No está incluido en el repositorio remoto porque
el token de publicación no tiene el permiso `workflow`; si se habilita ese permiso, basta
con hacer `git add -f .github/workflows/pages.yml` y hacer push para activarlo.

### Vercel (full stack, opcional)

El repositorio incluye `vercel.json` y `api/index.py` para exponer FastAPI como función
serverless y servir el frontend compilado:

```bash
npm i -g vercel
vercel
```

La reescritura `/api/(.*) → /api/index` conecta el frontend con el backend. Si se prefiere
separar servicios, desplegar el backend en Render/Railway y definir `VITE_API_URL` en el
frontend:

```bash
cd frontend
VITE_API_URL=https://mi-backend.onrender.com npm run build
```

### Local con un solo servicio

```bash
cd frontend && npm run build
cd ../backend
.venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

FastAPI detecta `frontend/dist` y sirve la aplicación en `/`.

---

## Estructura del proyecto

```
segip-agente/
├── backend/
│   ├── app/
│   │   ├── knowledge.py      # base de conocimiento y catálogo
│   │   ├── validation.py     # reglas habilitantes
│   │   ├── engine.py         # AG canónico en Python
│   │   ├── plan.py           # hoja de ruta, checklist y costos
│   │   ├── export.py         # evidencia CSV / Markdown / JSON
│   │   ├── schemas.py        # modelos Pydantic
│   │   └── main.py           # API FastAPI
│   ├── scripts/
│   │   ├── exportar_catalogo.py
│   │   └── generar_fixture.py
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── components/       # UI React
│   │   ├── lib/
│   │   │   ├── engine.ts     # espejo TypeScript del AG
│   │   │   ├── plan.ts
│   │   │   ├── validation.ts
│   │   │   ├── api.ts        # detección de API + fallback offline
│   │   │   ├── export.ts
│   │   │   └── catalogo.json
│   │   └── App.tsx
│   └── vite.config.ts
├── shared/
│   ├── catalogo.json
│   └── parity_fixture.json
├── docs/                     # capturas para la entrega
├── .github/workflows/pages.yml   # alternativa de CI (solo local)
├── api/index.py              # entrada serverless para Vercel
├── vercel.json
└── README.md
```

---

## Determinismo y paridad Python ↔ TypeScript

La reproducibilidad es un requisito del informe: una misma semilla debe producir el mismo
mejor individuo y el mismo historial en ambos motores.

- PRNG **Mulberry32** idéntico en Python y TypeScript.
- Redondeo a décimas con `floor(x·10 + 0.5)/10`, no `Math.round`.
- Evaluación en **aritmética entera de décimas** para evitar diferencias de punto flotante.
- Orden estable de la población y de las operaciones.
- Prueba `frontend/src/lib/engine.test.ts` contra el fixture generado por Python.

Para regenerar el fixture después de cambiar el motor:

```bash
cd backend
.venv/bin/python scripts/generar_fixture.py
cd ../frontend
npm test
```

---

## Créditos y alcance

- Diseño del agente: metodología **REAS** (Rendimiento, Entorno, Actuadores, Sensores).
- Fuente normativa y de costos: informe «Diseño de un Agente Inteligente con Algoritmos
  Genéticos para Licencia de Conducir SEGIP Bolivia».
- Stack: React 19, TypeScript, Vite, Python 3, FastAPI, Pydantic, SVG nativo.
- Los datos de sedes, esperas, aranceles y requisitos son referenciales y pueden cambiar.
  El sistema no reemplaza la consulta oficial en SEGIP, Banco Unión ni las autoridades de
  tránsito.
