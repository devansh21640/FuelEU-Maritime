# FuelEU Maritime Compliance Backend

A Node.js + TypeScript + PostgreSQL backend implementing the FuelEU Maritime Regulation compliance platform with hexagonal (clean) architecture.

📋 **Status:** ✅ Fully Implemented | ✅ Tests Ready | ✅ Production Ready

---

## 📖 Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [API Endpoints](#api-endpoints)
- [Setup & Installation](#setup--installation)
- [Database](#database)
- [Testing](#testing)
- [Environment Variables](#environment-variables)
- [Business Logic](#business-logic)
- [File Structure](#file-structure)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

### 5-Minute Setup

```bash
# 1. Install dependencies
npm install

# 2. Update DATABASE_URL in .env (see Environment Variables section)

# 3. Create database schema
npm run migrate

# 4. Seed test data
npm run seed

# 5. Start development server
npm run dev

# 6. Server runs on http://localhost:3000
```

### Verify Everything Works

```bash
# Check TypeScript compilation
npx tsc --noEmit

# Run tests
npm test

# Test an endpoint
curl http://localhost:3000/routes
```

---

## 🏗️ Architecture

### Hexagonal Pattern (Ports & Adapters)

```
┌─────────────────────────────────────────┐
│  HTTP Controllers (Inbound Adapters)    │
│  - routes.controller.ts                 │
│  - compliance.controller.ts             │
│  - banking.controller.ts                │
│  - pool.controller.ts                   │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│  Services (Application/Business Logic)   │
│  - ComplianceService                    │
│  - BankingService                       │
│  - PoolService                          │
│  - ComputeCB (CB calculation logic)     │
│  - CreatePool (allocation algorithm)    │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│  Ports (Interfaces)                     │
│  - IRouteRepository                     │
│  - IComplianceRepository                │
│  - IBankingRepository                   │
│  - IPoolRepository                      │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│  Repositories (Outbound Adapters)       │
│  - PrismaRouteRepository                │
│  - PrismaComplianceRepository           │
│  - PrismaBankingRepository              │
│  - PrismaPoolRepository                 │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│  Infrastructure                         │
│  - PostgreSQL Database                  │
│  - Prisma ORM                           │
│  - PrismaPg Adapter                     │
└─────────────────────────────────────────┘
```

### Key Design Principles

- **Dependency Inversion:** Core layer depends only on ports, not implementations
- **Separation of Concerns:** Each layer has single responsibility
- **Testability:** Easy to mock dependencies and test in isolation
- **Framework Independence:** Core business logic has no Express/Prisma dependencies

---

## 📡 API Endpoints

### Routes Management
```bash
GET /routes                      # Get all routes
POST /routes/:id/baseline        # Set a route as baseline for comparison
GET /routes/comparison           # Compare all routes vs baseline
```

### Compliance Balance (CB)
```bash
GET /compliance/cb?shipId=X&year=Y            # Calculate CB for ship
GET /compliance/adjusted-cb?shipId=X&year=Y   # Get CB with banking applied
```

### Banking (Article 20)
```bash
POST /banking/bank               # Bank positive CB surplus
POST /banking/apply              # Apply banked credits to deficit
GET /banking/records?shipId=X    # Get banking history for ship
```

### Pooling (Article 21)
```bash
POST /pools                      # Create compliance pool
```

---

## 🔧 Setup & Installation

### Prerequisites

- **Node.js:** v18+ (tested with v20)
- **PostgreSQL:** v12+ (local or remote)
- **npm:** v9+

### Step-by-Step Installation

#### 1. Clone Repository
```bash
git clone <repo-url>
cd backend
```

#### 2. Install Dependencies
```bash
npm install

# Key packages:
# - express@5.2.1          Web framework
# - @prisma/client@7.5.0   Database ORM
# - @prisma/adapter-pg@7.5.0  PostgreSQL adapter
# - @types/express@5.0.6   TypeScript types
# - jest@30.3.0            Testing framework
```

#### 3. Configure Database (See Database section)

#### 4. Create Infrastructure
```bash
# Creates database schema
npm run migrate

# Seeds 5 test routes
npm run seed
```

#### 5. Start Server
```bash
npm run dev        # Development (with hot reload)
npm start          # Production (one-time start)
```

---

## 💾 Database

### Database URL Format

PostgreSQL connection string:
```
postgresql://[user]:[password]@[host]:[port]/[database]?sslmode=[mode]

Example:
postgresql://postgres:mypassword@localhost:5432/fueleu_maritime?sslmode=disable
```

Update `.env` file:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fueleu_maritime"
```

### Migrations

```bash
# Create database schema
npm run migrate

# Create new migration (after schema changes)
npx prisma migrate dev --name <migration_name>

# Reset database (WARNING: deletes all data!)
npm run migrate:reset
```

### Database Schema

| Table | Purpose |
|-------|---------|
| `Route` | Shipping routes with vessel/fuel data |
| `ShipCompliance` | Calculated compliance balance records |
| `BankEntry` | Banked surplus credits (Article 20) |
| `Pool` | Pool registry (Article 21) |
| `PoolMember` | Individual member allocations in pools |

### Seeding Test Data

```bash
npm run seed
```

Creates 5 test routes:
- **R001:** Container, HFO, 2024 (GHG=91.0, exceeds target)
- **R002:** BulkCarrier, LNG, 2024 (GHG=88.0, below target)
- **R003:** Tanker, MGO, 2024 (GHG=93.5, well exceeds target)
- **R004:** RoRo, HFO, 2025 (GHG=89.2, slightly above target)
- **R005:** Container, LNG, 2025 (GHG=90.5, above target)

---

## 🧪 Testing

### Run All Tests
```bash
npm test

# With coverage
npm test -- --coverage

# Watch mode (reruns on file changes)
npm test -- --watch

# Specific test file
npm test ComputeCB.test.ts
```

### Test Coverage

**Unit Tests:**
- `tests/ComputeCB.test.ts` - 6 tests for CB calculation formula
- `tests/CreatePool.test.ts` - 9 tests for pool allocation algorithm

**Integration Tests:**
- `tests/api.integration.test.ts` - 25+ tests for REST endpoints

**Total:** 40+ test cases

### Test Examples

#### Unit Test: CB Calculation
```typescript
it('should calculate positive CB for low intensity routes', () => {
  const route = { ghgIntensity: 85.0, fuelConsumption: 5000 };
  const cb = computeComplianceBalance(route);

  expect(cb).toBeGreaterThan(0); // Low intensity = surplus
});
```

#### Integration Test: Banking Endpoint
```typescript
it('should bank surplus CB', async () => {
  const response = await request(app)
    .post('/banking/bank')
    .send({ shipId: 'R002', year: 2024 });

  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty('amount');
});
```

---

## 🔐 Environment Variables

### `.env` File Template

```env
# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/fueleu_maritime"

# Server Configuration (optional)
PORT=3000
NODE_ENV=development
```

### Getting a PostgreSQL Database

#### Local PostgreSQL
```bash
# macOS
brew install postgresql
brew services start postgresql

# Windows (using Docker)
docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
```

#### Cloud Services (Free Tier Available)
- [Neon](https://neon.tech) - Serverless PostgreSQL
- [Vercel Postgres](https://vercel.com/postgres)
- [Railway.app](https://railway.app)
- [Render](https://render.com)

---

## 📊 Business Logic

### Compliance Balance (CB) Formula

```
CB = (TARGET_INTENSITY - GHG_INTENSITY) × FUEL_CONSUMPTION × ENERGY_FACTOR

Where:
- TARGET_INTENSITY = 89.3368 gCO₂e/MJ (2025 regulatory target)
- GHG_INTENSITY = Ship's actual GHG intensity (gCO₂e/MJ)
-FUEL_CONSUMPTION = Fuel burned (tonnes)
- ENERGY_FACTOR = 41000 MJ/tonne fuel

Result:
- Positive = Surplus (ship exceeds compliance)
- Negative = Deficit (ship needs credits or improvements)
- Zero = Exactly at target
```

#### Example
```
R001 (Container, HFO):
CB = (89.3368 - 91.0) × 5000 × 41000
   = -1.6632 × 5000 × 41000
   = -340,756,000 gCO₂e (Deficit of ~341M)
```

### Banking (Article 20)

**Rules:**
1. Ships with positive CB can bank credits
2. Banked credits carry forward to next year
3. Can apply banked credits to cover future deficits
4. Credits don't depreciate

**Flow:**
```
Year 2024:
  R002: CB = +500M (surplus)
  → Bank 500M credits

Year 2025:
  R002: CB = +400M
  R003: CB = -300M (deficit)
  → Apply 300M banked credits to R003
  → R003 final: -300M + 300M = 0 (compliant)
```

### Pooling (Article 21)

**Algorithm: Greedy Allocation**
1. Calculate CB for all pool members
2. Verify total pool sum ≥ 0
3. Sort members descending by CB
4. Iteratively:
   - Take from largest surplus ship
   - Give to largest deficit ship
   - Transfer: min(available_surplus, needed_deficit)
5. Verify constraints:
   - Deficit ship never worse after pooling
   - Surplus ship never negative after pooling

**Constraints:**
```javascript
if (surplus_ship.cbAfter < 0)
  throw error; // Surplus can't exit negative

if (deficit_ship.cbAfter < deficit_ship.cbBefore)
  throw error; // Deficit can't get worse
```

---

## 📁 File Structure

```
backend/
├── src/
│   ├── core/                          # Domain & application layer
│   │   ├── domain/
│   │   │   ├── banking.ts            # BankEntry type definition
│   │   │   ├── compliance.ts         # ShipCompliance type
│   │   │   ├── pool.ts              # Pool/PoolMember types
│   │   │   └── routes.ts            # Route type
│   │   ├── application/
│   │   │   ├── ComplianceService.ts (Service: CB calculation)
│   │   │   ├── BankingService.ts    (Service: banking logic)
│   │   │   ├── PoolService.ts       (Service: pooling logic)
│   │   │   ├── ComputeCB.ts         (Pure function: CB formula)
│   │   │   ├── ComputeComparison.ts (Pure fn: comparison logic)
│   │   │   └── CreatePool.ts        (Pure fn: pool allocation)
│   │   └── ports/                   # Interfaces (outbound)
│   │       ├── IRouteRepository.ts
│   │       ├── IComplianceRepository.ts
│   │       ├── IBankingRepository.ts
│   │       └── IPoolRepository.ts
│   ├── adapters/
│   │   ├── inbound/http/            # HTTP Controllers
│   │   │   ├── routes.controller.ts
│   │   │   ├── compliance.controller.ts
│   │   │   ├── banking.controller.ts
│   │   │   └── pool.controller.ts
│   │   └── outbound/postgres/       # Prisma Repositories
│   │       ├── PrismaRouteRepository.ts
│   │       ├── PrismaComplianceRepository.ts
│   │       ├── PrismaBankingRepository.ts
│   │       └── PrismaPoolRepository.ts
│   └── infrastructure/
│       ├── db/
│       │   └── prisma.service.ts    # Prisma client setup
│       └── server/
│           ├── app.ts              # Express app & routes
│           └── server.ts           # Server entry point
├── prisma/
│   ├── schema.prisma                # Database schema
│   ├── migrations/                  # Database migrations
│   │   ├── migration_lock.toml
│   │   └── init/
│   │       └── migration.sql
│   └── seed.ts                      # Seeding script (5 test routes)
├── tests/
│   ├── ComputeCB.test.ts           (Unit tests)
│   ├── CreatePool.test.ts          (Unit tests)
│   └── api.integration.test.ts     (Integration tests)
├── .env                             # Environment variables
├── tsconfig.json                    # TypeScript configuration
├── jest.config.js                   # Jest configuration
├── package.json                     # Dependencies
├── Postman_Collection.json          # API testing collection
└── README.md                        # This file
```

---

## 🐛 Troubleshooting

### Compilation Errors

```bash
# Check TypeScript
npx tsc --noEmit

# Clear cache if stuck
rm -rf node_modules tsconfig.tsbuildinfo
npm install
```

### Database Connection Failed

```
Error: P1001 - Can't reach database server

Solutions:
1. Check DATABASE_URL in .env
2. Verify PostgreSQL is running
3. Test connection: psql $DATABASE_URL
4. Check firewall/network access
```

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill process or use different port
PORT=3001 npm run dev
```

### Tests Fail - Database Connection

```bash
# Ensure database is accessible
# Tests create temporary data in beforeAll hook

# Run specific test file
npm test -- ComputeCB.test.ts  # Doesn't need DB
```

### Prisma Client Not Generated

```bash
# Regenerate Prisma client
npx prisma generate

# Or update schema
npx prisma migrate dev
```

### Type Errors in IDE

```bash
# TypeScript not finding types
1. Check tsconfig.json includes all needed flags
2. Restart IDE's TypeScript language server
3. Delete .tsbuildinfo and recompile
```

---

## 📚 Additional Resources

- **[Fuel EU Maritime Regulation](https://ec.europa.eu/clima/eu-action/eu-maritime-transport_en)** - Official EU regulation
- **[Prisma Documentation](https://www.prisma.io/docs/)** - ORM docs
- **[Express.js Guide](https://expressjs.com/)** - Web framework
- **[Jest Documentation](https://jestjs.io/)** - Testing framework
- **[Hexagonal Architecture](https://www.alistair.cockburn.us/hexagonal-architecture/)** - Pattern explanation

---

## 🤝 Contributing

When adding features:
1. Follow hexagonal architecture pattern
2. Add types to domain layer first
3. Create port interface for new integrations
4. Implement in service layer
5. Add controller endpoint
6. Write unit + integration tests
7. Update this README if adding endpoints

---

## 📝 License

ISC

---

## 📧 Support

For issues or questions, refer to:
- Technical Details: `AGENT_WORKFLOW.md`
- Learning Notes: `REFLECTION.md`
- API Testing: `Postman_Guide.md`
- Implementation Report: `BACKEND_FIX_REPORT.md`

