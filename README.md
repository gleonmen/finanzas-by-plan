# Mis Finanzas — App de finanzas personales

Aplicación web para gestionar finanzas personales: configurar tipos reutilizables
de ingresos y egresos, registrar movimientos mensuales y visualizar en dashboards
de dónde vienen los ingresos y en qué se van los egresos.

> Convención de idioma: **el código está en inglés** (tablas, columnas, variables,
> funciones, comentarios). **El texto de la interfaz está en español**, pero los
> textos viven en una capa de i18n (`frontend/src/i18n/`) para poder soportar
> otros idiomas sin tocar la lógica.

## Funcionalidades (MVP)

- **Configurar tipos**: plantillas reutilizables con tipo (ingreso/egreso),
  categoría (fija), nombre/descripción (≤159), clasificación esencial / no
  esencial (solo egresos), **periodicidad** (mensual, anual, etc.) y un **valor
  por defecto**.
- **Registrar movimientos**: al elegir una plantilla se **precargan** el valor y
  la periodicidad (ambos editables); se registra por mes y año.
- **5 dashboards**:
  1. Egresos por categoría (torta) + total.
  2. Esenciales vs. no esenciales: total y porcentaje.
  3. Top 5 conceptos con más gasto (sin importar la categoría): concepto,
     categoría, valor y % sobre el total de egresos del período.
  4. Resumen anual: ingresos vs. egresos por mes, año corrido (YTD), y egresos por
     esencial/no esencial y por categoría.
  5. Ahorros e inversiones: total mensual invertido/ahorrado.

El **concepto** (nombre/descripción) se normaliza a *sentence case* con espacios
limpios al guardarse (regla de dominio `format_concept`).

Los reportes usan **contabilidad por caja**: un monto cae completo en el mes en
que se registra (los montos anuales no se prorratean). La periodicidad es
metadato/referencia.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React + TypeScript + Vite, React Router, TanStack Query, Recharts |
| Backend | Python + FastAPI, SQLAlchemy 2.0 (Clean Architecture por capas) |
| Base de datos | PostgreSQL (gestionado por **Supabase** en producción) |
| Empaquetado | Docker + Docker Compose |

### Arquitectura del backend (Clean Architecture)

```
backend/app/
  domain/          # entidades, enums, interfaces de repositorio (puertos) — sin dependencias
  application/     # casos de uso + DTOs (reglas de negocio, sin framework)
  infrastructure/  # SQLAlchemy: modelos, sesión y repositorios (adaptadores)
  interfaces/api/  # FastAPI: routers, schemas Pydantic, wiring de dependencias
```

La dirección de dependencias apunta hacia el dominio: `application` depende de
`domain`; `infrastructure` e `interfaces` dependen de `application`/`domain` a
través de interfaces (inversión de dependencias).

## Estructura de las tablas

Ver `supabase/migrations/0001_init.sql`.

### `categories` (referencia fija, sembrada)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `code` | text unique | ej. `HOME`, `SALARY` (etiquetas en español en el frontend) |
| `transaction_type` | text | `INCOME` \| `EXPENSE` |
| `sort_order` | int | orden de despliegue |

### `transaction_templates` (los "tipos" configurables)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `transaction_type` | text | `INCOME` \| `EXPENSE` |
| `category_id` | uuid FK → categories | debe coincidir con el tipo (FK compuesta) |
| `name` | varchar(159) | descripción |
| `is_essential` | boolean null | obligatorio en egresos, `NULL` en ingresos |
| `default_amount` | numeric(14,2) | valor por defecto que se precarga |
| `frequency` | text | `WEEKLY`…`ANNUAL`, `ONE_TIME` |
| `is_active` | boolean | soft-delete |
| `created_at` / `updated_at` | timestamptz | |

### `transactions` (movimientos mensuales)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `template_id` | uuid FK → templates | plantilla de origen |
| `transaction_type`, `category_id`, `name`, `is_essential`, `frequency` | — | **snapshot** de la plantilla al registrar |
| `amount` | numeric(14,2) | valor real (editable) |
| `period_year`, `period_month` | int | período contable |
| `created_at` / `updated_at` | timestamptz | |

Los campos snapshot protegen los reportes históricos si la plantilla cambia luego.

## API

Base: `/api`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/categories?type=` | Categorías fijas por tipo |
| GET/POST | `/templates` | Listar / crear tipos |
| GET/PUT/DELETE | `/templates/{id}` | Obtener / editar / desactivar |
| GET/POST | `/transactions?year=&month=&type=` | Listar / crear movimientos |
| GET/PUT/DELETE | `/transactions/{id}` | Obtener / editar / eliminar |
| GET | `/reports/expenses-by-category?year=&month=` | Torta de egresos |
| GET | `/reports/essential-breakdown?year=&month=` | Esencial vs. no esencial |
| GET | `/reports/top-concepts?year=&month=&limit=` | Top N conceptos con más gasto |
| GET | `/reports/yearly-summary?year=` | Resumen anual + YTD |
| GET | `/reports/savings?year=` | Ahorros/inversiones por mes |

Documentación interactiva (Swagger) en `http://localhost:8000/docs`.

## Correr localmente

### Opción A — Docker Compose (recomendada)

Levanta Postgres + backend + frontend. Las migraciones (`supabase/migrations`) se
aplican automáticamente al Postgres local en el primer arranque.

```bash
docker compose up -d --build
```

- Frontend: http://localhost:8080
- API: http://localhost:8000/api  ·  Swagger: http://localhost:8000/docs

Para detener: `docker compose down` (agrega `-v` para borrar también los datos).

### Opción B — Sin Docker

**Base de datos con Supabase CLI** (Postgres local + migraciones):
```bash
supabase start        # levanta Postgres local y aplica supabase/migrations
```

**Backend** (Python 3.11+):
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env    # ajusta DATABASE_URL
uvicorn app.main:app --reload
pytest                  # tests unitarios de dominio/aplicación
```

**Frontend** (Node 20+):
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8000/api
npm run dev              # http://localhost:5173
```

## Despliegue en la nube

- **Base de datos → Supabase (gestionado)**: crea un proyecto, aplica las
  migraciones con `supabase db push` (o desde el editor SQL) y usa la cadena de
  conexión de *Project Settings → Database* como `DATABASE_URL` del backend.
- **Backend → contenedor** (Cloud Run, Render, Railway o Fly.io): despliega
  `backend/Dockerfile`, define `DATABASE_URL` (Supabase) y `CORS_ORIGINS` (dominio
  del frontend).
- **Frontend → estático**: `frontend/Dockerfile` genera un build servido por Nginx
  para cualquier host de contenedores; alternativamente Vercel/Netlify con
  `VITE_API_URL` apuntando a la URL pública del backend.

Nota: el MVP es de un solo usuario, **sin autenticación**. Antes de exponerlo
públicamente conviene añadir auth (p. ej. Supabase Auth) y separar datos por
usuario.

## Estructura del repositorio

```
proyecto-finanzas-2/
├── backend/            # API FastAPI (Clean Architecture) + tests
├── frontend/           # SPA React + TypeScript (Vite)
├── supabase/           # config del CLI + migraciones SQL (esquema + seed)
├── docker-compose.yml  # stack local: db + backend + frontend
└── README.md
```
