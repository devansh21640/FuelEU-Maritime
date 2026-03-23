import express from 'express';
import cors from 'cors';
import { PrismaRouteRepository } from '../../adapters/outbound/postgres/PrismaRouteRepository';
import { PrismaComplianceRepository } from '../../adapters/outbound/postgres/PrismaComplianceRepository';
import { PrismaBankingRepository } from '../../adapters/outbound/postgres/PrismaBankingRepository';
import { PrismaPoolRepository } from '../../adapters/outbound/postgres/PrismaPoolRepository';

import { ComplianceService } from '../../core/application/ComplianceService';
import { BankingService } from '../../core/application/BankingService';
import { PoolService } from '../../core/application/PoolService';

import { RoutesController } from '../../adapters/inbound/http/routes.controller';
import { ComplianceController } from '../../adapters/inbound/http/compliance.controller';
import { BankingController } from '../../adapters/inbound/http/banking.controller';
import { PoolController } from '../../adapters/inbound/http/pool.controller';

const app = express();
app.use(cors());
app.use(express.json());

// Repositories
const routeRepo = new PrismaRouteRepository();
const complianceRepo = new PrismaComplianceRepository();
const bankingRepo = new PrismaBankingRepository();
const poolRepo = new PrismaPoolRepository();

// Services
const complianceService = new ComplianceService(routeRepo, complianceRepo, bankingRepo);
const bankingService = new BankingService(bankingRepo, complianceRepo);
const poolService = new PoolService(poolRepo, complianceRepo);

// Controllers
const routesController = new RoutesController(routeRepo);
const complianceController = new ComplianceController(complianceService);
const bankingController = new BankingController(bankingService);
const poolController = new PoolController(poolService);

// Routes
// 1. Routes
app.get('/routes', (req: express.Request, res: express.Response) => routesController.getAll(req, res));
app.post('/routes/:id/baseline', (req: express.Request, res: express.Response) => routesController.setBaseline(req, res));
app.get('/routes/comparison', (req: express.Request, res: express.Response) => routesController.getComparison(req, res));

// 2. Compliance
app.get('/compliance/cb', (req: express.Request, res: express.Response) => complianceController.getCB(req, res));
app.get('/compliance/adjusted-cb', (req: express.Request, res: express.Response) => complianceController.getAdjustedCB(req, res));

// 3. Banking
app.post('/banking/bank', (req: express.Request, res: express.Response) => bankingController.bankSurplus(req, res));
app.post('/banking/apply', (req: express.Request, res: express.Response) => bankingController.applyBanked(req, res));
app.get('/banking/records', (req: express.Request, res: express.Response) => bankingController.getRecords(req, res));

// 4. Pools
app.post('/pools', (req: express.Request, res: express.Response) => poolController.createPool(req, res));

export default app;
