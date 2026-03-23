# FuelEU Maritime Frontend

## Overview
This frontend is a React + TypeScript + TailwindCSS dashboard for FuelEU Maritime compliance workflows.

It provides four operational tabs:
- Routes
- Compare
- Banking
- Pooling

All values are loaded from the backend API and mapped through a hexagonal frontend architecture.

## Architecture Summary

```text
src/
  core/
    domain/
    application/
    ports/
  adapters/
    ui/
    infrastructure/
  shared/
```

- Core: domain types and pure use-cases with no React or HTTP coupling.
- Ports: interfaces that define outbound requirements from core.
- Infrastructure adapters: concrete API client implementing ports.
- UI adapters: React components that invoke use-cases and render screens.
- Shared: formatting and common helpers used across tabs.

## Functional Coverage

### 1. Routes
- GET /routes
- Filters: vesselType, fuelType, year
- Set baseline via POST /routes/:id/baseline

### 2. Compare
- GET /routes/comparison
- Shows baseline marker and comparison table
- Computes and displays percent difference and compliance
- Chart rendered using Recharts
- Target: 89.3368 gCO2e/MJ

### 3. Banking
- GET /compliance/cb
- POST /banking/bank
- POST /banking/apply
- KPI cards: cb_before, applied, cb_after
- Actions are disabled when preconditions are not met

### 4. Pooling
- GET /compliance/adjusted-cb for selected ships
- POST /pools
- Validates pool constraints in preview:
  - Sum(adjustedCB) >= 0
  - Deficit ship cannot exit worse
  - Surplus ship cannot exit negative
- Create button disabled when invalid

## Setup & Run

### Prerequisites
- Node.js 18+
- Backend API running locally

### Environment
Create/update:

```env
VITE_API_BASE_URL=http://localhost:3000
```

### Install dependencies

```bash
npm install
```

### Start dev server

```bash
npm run dev
```

Default URL: http://localhost:5173

## Tests

Run unit/component tests:

```bash
npm run test
```

Watch mode:

```bash
npm run test:watch
```

## Build

```bash
npm run build
```

## Sample API Requests / Responses

Routes:

```http
GET /routes
```

Comparison:

```http
GET /routes/comparison
```

Banking:

```http
GET /compliance/cb?shipId=R001&year=2024
POST /banking/bank
POST /banking/apply
```

Pooling:

```http
GET /compliance/adjusted-cb?shipId=R001&year=2024
POST /pools
```

## Notes
- If the UI shows backend connectivity errors, verify backend is running on the URL in VITE_API_BASE_URL.
- Ensure backend migration + seed scripts were executed before using comparison, banking, and pooling flows.
