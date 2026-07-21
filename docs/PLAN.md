# App de Finanzas Personales — Plan del MVP

## Contexto

El usuario quiere una aplicación web para gestionar sus finanzas personales. El
directorio (`/Users/giovannileon/Claude/proyecto-finanzas-2`) está **vacío**: es
un proyecto nuevo desde cero, no hay código que reutilizar.

El MVP debe permitir: (1) configurar "tipos" reutilizables de ingresos/egresos,
(2) registrar movimientos mensuales, y (3) ver 4 dashboards analíticos (torta de
egresos por categoría, esencial vs. no esencial, resumen anual ingresos/egresos,
y ahorros/inversiones mensuales).

**Decisiones confirmadas con el usuario:**
- Los "tipos" son **plantillas** con categoría, esencial/no-esencial, un **valor
  por defecto** y una **periodicidad** (ej. seguro auto 1.300.000 ANUAL, Netflix
  45.000 MENSUAL). Al registrar un movimiento se elige una plantilla y se precargan
  el valor y la periodicidad (ambos editables).
- **Registro manual con precarga**: el usuario registra cada movimiento a mano; la
  plantilla solo precarga los datos como referencia. No hay auto-generación de
  movimientos recurrentes en el MVP.
- **Contabilidad por caja (mes real del pago)**: el monto de un movimiento cae
  completo en el mes en que se registra; los montos anuales NO se prorratean. La
  periodicidad es metadato/referencia, no cambia el cálculo de los reportes.
- **Stack**: React + TypeScript (front) / Python + FastAPI (back).
- **DB**: Supabase (Postgres), accedida **solo desde el backend**.
- **Auth**: sin login, single-user, en el MVP (dejando la puerta abierta a auth después).

**Convenciones (nota del usuario):** todo el código (tablas, columnas, variables,
funciones, comentarios) en **inglés**; el texto visible para el usuario en
**español**, pero sin asumir en el código que siempre será español → las etiquetas
en español viven en un diccionario i18n del frontend, keyed por el `code` en inglés.
Moneda por defecto **COP** con formato `es-CO` (separador de miles con punto),
implementado de forma configurable (`Intl.NumberFormat`).

---

## Modelo de datos (Postgres / Supabase)

Tres tablas. Enums de categorías **fijos**, sembrados como datos (no editables por
el usuario), pero en tabla de referencia para mantener FKs limpias.

### `categories` (referencia, sembrada / fija)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `code` | text unique | `HOME, FOOD, TRANSPORT, CREDIT_DEBT, ENTERTAINMENT, TAXES_SCHEDULED, CAR, SAVINGS_INVESTMENT, FAMILY` (egresos); `SALARY, RENTALS, INVESTMENTS, OTHER` (ingresos) |
| `transaction_type` | text enum | `INCOME` \| `EXPENSE` |
| `sort_order` | int | orden de despliegue |

Etiquetas en español (Hogar, Comida, …) → diccionario i18n del frontend keyed por `code`.

### `transaction_templates` (los "tipos" configurables)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `transaction_type` | text enum | `INCOME` \| `EXPENSE` |
| `category_id` | uuid FK → categories | debe coincidir con el `transaction_type` (validado) |
| `name` | varchar(159) | descripción, máx 159 chars |
| `is_essential` | boolean null | solo aplica a `EXPENSE`; `NULL` para ingresos |
| `default_amount` | numeric(14,2) | valor por defecto que se precarga |
| `frequency` | text enum | `WEEKLY, MONTHLY, BIMONTHLY, QUARTERLY, SEMIANNUAL, ANNUAL, ONE_TIME` — periodicidad de referencia |
| `is_active` | boolean | soft-delete / ocultar |
| `created_at` / `updated_at` | timestamptz | |

### `transactions` (movimientos mensuales)
| columna | tipo | notas |
|---|---|---|
| `id` | uuid PK | |
| `template_id` | uuid FK → templates | plantilla de origen |
| `transaction_type` | text enum | **snapshot** al momento del registro |
| `category_id` | uuid FK → categories | **snapshot** |
| `name` | varchar(159) | **snapshot** |
| `is_essential` | boolean null | **snapshot** (solo egresos) |
| `frequency` | text enum | **snapshot** de la periodicidad de la plantilla |
| `amount` | numeric(14,2) | valor real (precargado del default, editable) |
| `period_year` | int | ej. 2026 |
| `period_month` | int | 1–12 |
| `created_at` / `updated_at` | timestamptz | |

**Por qué snapshot:** copiar `type/category/name/is_essential` al `transaction`
protege los reportes históricos si luego se edita/borra la plantilla.

Migraciones + seed de `categories` como SQL en `supabase/migrations/` (Supabase CLI).

---

## Backend — FastAPI con Clean Architecture

Estructura por capas con inversión de dependencias (domain no depende de nada;
infra e interfaces dependen hacia adentro):

```
backend/
  app/
    domain/               # entidades, enums, interfaces de repositorio (ports)
      entities.py
      enums.py
      repositories.py     # ABCs: TemplateRepository, TransactionRepository, CategoryRepository, ReportRepository
    application/          # casos de uso + DTOs (lógica de negocio, sin framework)
      use_cases/
      dtos.py
    infrastructure/       # implementaciones concretas
      db/
        models.py         # modelos SQLAlchemy
        session.py        # engine/sesión hacia Supabase (DATABASE_URL)
      repositories/       # impl. de los ports sobre SQLAlchemy
    interfaces/api/       # FastAPI: routers + schemas Pydantic + wiring de deps
      routers/
      schemas.py
      deps.py
    config.py             # settings (pydantic-settings, lee .env)
    main.py               # crea la app, monta routers, CORS
  tests/
  pyproject.toml
  Dockerfile
supabase/
  migrations/             # esquema + seed (SQL, Supabase CLI)
  config.toml
```

**Endpoints REST (`/api`):**
- `GET /categories?type=EXPENSE|INCOME`
- Templates (tipos): `GET /templates`, `POST /templates`, `GET /templates/{id}`, `PUT /templates/{id}`, `DELETE /templates/{id}` (soft-delete)
- Transactions: `GET /transactions?year=&month=&type=`, `POST /transactions`, `PUT /transactions/{id}`, `DELETE /transactions/{id}`
- Reports (dashboards):
  - `GET /reports/expenses-by-category?year=&month=` → total + monto/% por categoría (torta)
  - `GET /reports/essential-breakdown?year=&month=` → totales y % esencial vs no-esencial
  - `GET /reports/yearly-summary?year=` → por mes: ingresos, egresos, egresos por esencial/no-esencial y por categoría; incluye acumulado "año corrido" (YTD)
  - `GET /reports/savings?year=` → total mensual de la categoría `SAVINGS_INVESTMENT`

**Validaciones (backend, autoridad):** todos los campos obligatorios; `name` ≤ 159;
`is_essential` requerido para egresos; `category` debe pertenecer al `type`;
`amount` > 0; `period_month` ∈ 1–12. (El front valida en paralelo para UX.)

---

## Frontend — React + TypeScript + Vite

```
frontend/src/
  api/            # cliente axios + endpoints tipados
  domain/         # tipos y enums TS (espejo del backend)
  i18n/es.ts      # etiquetas en español keyed por code (categorías, textos UI)
  lib/format.ts   # formateo de moneda/miles (Intl.NumberFormat es-CO) + input con máscara
  features/
    templates/    # vista "Configurar tipos" (CRUD)
    transactions/ # vista "Registrar movimiento" (form + lista del mes)
    dashboards/   # las 4 vistas de dashboard
  components/      # UI compartida (layout, nav, inputs, tabla)
  App.tsx         # React Router
```

**Librerías:** React Router, TanStack Query (fetching/caché), React Hook Form + Zod
(formularios y validación), Recharts (torta/barras/líneas).

**Vistas:**
1. **Configurar tipos** — CRUD de plantillas. Form: tipo → categoría (fija, filtrada por tipo) → nombre (≤159) → esencial/no-esencial (solo egresos) → periodicidad → valor por defecto (con separador de miles).
2. **Registrar movimiento** — elegir plantilla → precarga categoría/esencial/periodicidad/valor → editar valor y periodicidad → elegir mes/año → guardar. Lista de movimientos del mes con editar/borrar.
3. **Dashboards:**
   - Torta de egresos por categoría + total.
   - Esencial vs. no esencial: totales y porcentajes.
   - Resumen anual: barras por mes (ingresos vs egresos) + desglose por esencial/no-esencial y por categoría + acumulado "año corrido".
   - Ahorros/inversiones: línea/barras del total mensual invertido/ahorrado.

**Regla de formato de valor:** `Intl.NumberFormat('es-CO')` → miles con punto
(ej. `1.250.000`), centralizado en `lib/format.ts`, para no asumir locale fijo.

### Dirección de diseño (UI agradable, colores suaves)
- Paleta **pastel/suave** de baja saturación, mucho espacio en blanco, tipografía
  legible y esquinas redondeadas; tema claro por defecto. Tokens de color en un
  único archivo (variables CSS) para mantener consistencia y poder ajustar.
- Layout limpio con navegación lateral/superior entre las vistas; tarjetas suaves
  para los dashboards. Se seguirá la skill **dataviz** al construir las gráficas
  (torta/barras/líneas) para una paleta categórica accesible y coherente en las 4
  vistas, adaptada a los tonos suaves.

---

## Docker

- `backend/Dockerfile` — imagen Python, uvicorn.
- `frontend/Dockerfile` — build de Vite servido por Nginx (multi-stage).
- `docker-compose.yml` en la raíz — servicios `backend` y `frontend`; la DB es
  Supabase (remota) vía `DATABASE_URL`. Se documenta la opción `supabase start`
  para un Postgres local en desarrollo.
- `.env.example` en front y back (sin secretos reales).

---

## Documentación y Git

- **README.md** (raíz): propósito del proyecto, stack, estructura de las 3 tablas,
  cómo correrlo localmente (con Docker y sin Docker; setup de Supabase y
  migraciones), y cómo desplegarlo en la nube (backend → Cloud Run/Render/Railway;
  frontend → Vercel/Netlify o contenedor Nginx; DB → Supabase gestionado).
- **.gitignore**: `node_modules/`, `__pycache__/`, `.venv/`, `dist/`, `build/`,
  `.env` / `.env.*` (excepto `.env.example`), estado local del CLI de Supabase
  (`supabase/.branches`, `supabase/.temp`, `.supabase/`), IDE (`.vscode/`, `.idea/`),
  y archivos de SO (`.DS_Store`).
- `git init` + commit inicial. Se deja listo para `git remote add origin <url>`
  (no se conecta remoto porque el usuario aún no lo indicó).

---

## Orden de implementación

1. Scaffold de repo, `.gitignore`, estructura de carpetas, `docker-compose.yml`.
2. Migraciones Supabase: 3 tablas + seed de `categories`.
3. Backend: domain → application → infrastructure → interfaces (API); config y CORS.
4. Frontend: cliente API, i18n, formateo, vistas Configurar tipos y Registrar movimiento.
5. Endpoints de reports + los 4 dashboards.
6. Dockerfiles, README, `git init` + commit inicial.

## Verificación (end-to-end)

- `docker compose up` levanta front y back; `GET /api/categories` responde las
  categorías fijas por tipo.
- Crear una plantilla (ej. "Netflix", Entretenimiento, No esencial, 45.000),
  registrar un movimiento desde ella verificando que **precarga** el valor y que
  se puede **cambiar**; confirmar formato de miles en el input.
- Cargar movimientos de varios meses y validar los 4 dashboards (torta, esencial
  vs no-esencial con %, resumen anual + año corrido, ahorros mensuales).
- Validar reglas de formulario: campos obligatorios, `name` ≤ 159, esencial
  requerido solo en egresos.
- Tests unitarios de casos de uso y de los cálculos de reports en el backend.
