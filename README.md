# FuelEU Maritime Compliance Platform

A full-stack implementation of the FuelEU Maritime compliance module built with React + TypeScript on the frontend and Node.js + TypeScript + PostgreSQL on the backend. Both layers follow hexagonal (ports and adapters) architecture, keeping business logic independent of frameworks and infrastructure.

---

## What this project does

The platform covers four compliance workflows defined under EU Regulation 2023/1805:

- **Routes** — view and filter all voyage records, set a baseline for comparison
- **Compare** — measure every route against the baseline and the 89.3368 gCO₂e/MJ target, with a live bar chart
- **Banking (Article 20)** — bank a ship's surplus compliance balance for future use, or apply banked credits to offset a deficit
- **Pooling (Article 21)** — group ships into a pool so surplus CB from one vessel covers the deficit of another, with greedy allocation and full validation

---

## Repository layout

```
Maritime-Project/
├── frontend/          # React + TypeScript + TailwindCSS
├── backend/           # Node.js + TypeScript + PostgreSQL
├── AGENT_WORKFLOW.md
├── REFLECTION.md
└── README.md
```

---

## Architecture Diagram

![FuelEU Hexagonal Architecture](./fueleu_hexagonal_architecture.svg)

### Backend — Node.js + TypeScript + PostgreSQL

```
backend/src/
  core/
    domain/            # Plain TypeScript interfaces — Route, Pool, BankEntry, ShipCompliance
    application/       # Pure use-cases — ComputeCB, BankSurplus, ApplyBanked, CreatePool, ComputeComparison
    ports/             # Repository interfaces — IRouteRepository, IComplianceRepository, etc.
  adapters/
    inbound/http/      # Express routers and controllers
    outbound/postgres/ # Prisma repository implementations
  infrastructure/
    db/                # Prisma schema, migrations, seed
    server/            # Express app setup and entry point
```

The core layer has zero knowledge of Express or Prisma. Frameworks only appear in the adapters and infrastructure layers. Dependency flow is strictly: `core → ports → adapters`.

### Frontend — React + TypeScript + TailwindCSS

```
frontend/src/
  core/
    domain/            # Shared TypeScript types (no React imports)
    application/       # Pure functions — computePercentDiff, validatePool, formatCB
    ports/             # IApiService interface
  adapters/
    ui/
      tabs/            # RoutesTab, CompareTab, BankingTab, PoolingTab
      shared/          # KPICard, Badge, Spinner, Select
    infrastructure/    # ApiService — axios implementation of IApiService
```

React components implement the inbound port. The axios client implements the outbound port. The `core/` folder can be unit-tested without a browser or a running server.

---

## Core formula

```
CB = (89.3368 − ghgIntensity) × (fuelConsumption × 41,000)
```

- Positive CB → surplus (eligible for banking or contributing to a pool)
- Negative CB → deficit (needs banked credits or pool support)
- Target intensity: **89.3368 gCO₂e/MJ** (2% below 91.16, as per Annex IV)
- Energy factor: **41,000 MJ/tonne** of fuel

---

## Setup

### Prerequisites

- Node.js 18+
- npm 9+
- PostgreSQL (local or remote)

---

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fueleu_maritime
```

Run migrations and seed the five reference routes:

```bash
npm run migrate
npm run seed
```

Start the dev server:

```bash
npm run dev
# Runs on http://localhost:3001
```

---

### 2. Frontend

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:3001
```

Start the dev server:

```bash
npm run dev
# Runs on http://localhost:5173
```

The Vite dev server proxies all `/routes`, `/compliance`, `/banking`, and `/pools` requests to the backend, so no CORS configuration is needed during development.

---

## Running tests

### Backend (Jest + Supertest)

```bash
cd backend
npm test
```

28 tests across three suites:
- `ComputeCB.test.ts` — unit tests for the CB formula against all five seeded routes
- `CreatePool.test.ts` — unit tests for pool allocation, edge cases, and validation rules
- `api.integration.test.ts` — full HTTP integration tests against a live test database

### Frontend (Vitest)

```bash
cd frontend
npm test
```

Unit tests cover the pure use-case functions in `core/application/`.

---

## Build

```bash
# Backend — type-check only (no emit)
cd backend && npx tsc --noEmit

# Frontend — production bundle
cd frontend && npm run build
```

---

## API reference

### Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/routes` | All routes (supports `?vesselType`, `?fuelType`, `?year`) |
| `POST` | `/routes/:routeId/baseline` | Set a route as the comparison baseline |
| `GET` | `/routes/comparison` | Baseline vs all others with `percentDiff` and `compliant` |

### Compliance

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/compliance/cb?shipId&year` | Compute and snapshot CB for a ship/year |
| `GET` | `/compliance/adjusted-cb?shipId&year` | CB after any applied bank entries |

### Banking

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/banking/records?shipId` | All bank entries for a ship |
| `POST` | `/banking/bank` | Bank a ship's positive CB |
| `POST` | `/banking/apply` | Apply banked credits to a deficit ship |

### Pooling

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/pools` | Create a pool — validates sum ≥ 0, runs greedy allocation |

### Example — comparison response

```http
GET /routes/comparison
```

```json
{
  "baselineId": "R001",
  "baselineIntensity": 91.0,
  "comparison": [
    {
      "routeId": "R002",
      "vesselType": "BulkCarrier",
      "fuelType": "LNG",
      "year": 2024,
      "ghgIntensity": 88.0,
      "percentDiff": -3.2967,
      "compliant": true
    },
    {
      "routeId": "R003",
      "vesselType": "Tanker",
      "fuelType": "MGO",
      "year": 2024,
      "ghgIntensity": 93.5,
      "percentDiff": 2.7473,
      "compliant": false
    }
  ]
}
```

---

## Notes for evaluators

- Run `npm run seed` in the backend before testing comparison, banking, or pooling — those flows depend on the five reference routes being present.
- The backend must be running before the frontend dev server is started (the Vite proxy needs a target to connect to).
- AI agent usage is documented in `AGENT_WORKFLOW.md`. Reflections on the process are in `REFLECTION.md`.
- All 28 backend tests pass against a live database. The test suite spins up with its own data, clears it in `beforeAll`, and tears it down in `afterAll`, so it is safe to run against a shared dev database.
