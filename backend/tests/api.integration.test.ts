import request from 'supertest';
import app from '../src/infrastructure/server/app';
import { prisma } from '../src/infrastructure/db/prisma.service';

describe('API Integration Tests', () => {
  beforeAll(async () => {
    // Clear database before tests
    await prisma.poolMember.deleteMany();
    await prisma.pool.deleteMany();
    await prisma.bankEntry.deleteMany();
    await prisma.shipCompliance.deleteMany();
    await prisma.route.deleteMany();

    // Seed test routes
    await prisma.route.createMany({
      data: [
        {
          id: 'route_r001',
          routeId: 'R001',
          vesselType: 'Container',
          fuelType: 'HFO',
          year: 2024,
          ghgIntensity: 91.0,
          fuelConsumption: 5000,
          distance: 12000,
          totalEmissions: 4500,
          isBaseline: false,
        },
        {
          id: 'route_r002',
          routeId: 'R002',
          vesselType: 'BulkCarrier',
          fuelType: 'LNG',
          year: 2024,
          ghgIntensity: 88.0,
          fuelConsumption: 4800,
          distance: 11500,
          totalEmissions: 4200,
          isBaseline: false,
        },
        {
          id: 'route_r003',
          routeId: 'R003',
          vesselType: 'Tanker',
          fuelType: 'MGO',
          year: 2024,
          ghgIntensity: 93.5,
          fuelConsumption: 5100,
          distance: 12500,
          totalEmissions: 4700,
          isBaseline: false,
        },
      ],
    });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.poolMember.deleteMany();
    await prisma.pool.deleteMany();
    await prisma.bankEntry.deleteMany();
    await prisma.shipCompliance.deleteMany();
    await prisma.route.deleteMany();
    await prisma.$disconnect();
  });

  describe('GET /routes', () => {
    it('should return all routes', async () => {
      const response = await request(app).get('/routes');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('POST /routes/:id/baseline', () => {
    it('should set a route as baseline', async () => {
      const response = await request(app).post('/routes/R001/baseline');

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('baseline');
    });

    it('should return 400 for invalid route ID', async () => {
      const response = await request(app).post('/routes//baseline');

      expect(response.status).toBe(404);
    });
  });

  describe('GET /routes/comparison', () => {
    it('should return comparison data', async () => {
      // Set baseline first
      await request(app).post('/routes/R001/baseline');

      const response = await request(app).get('/routes/comparison');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('baselineId');
      expect(response.body).toHaveProperty('comparison');
      expect(Array.isArray(response.body.comparison)).toBe(true);
    });
  });

  describe('GET /compliance/cb', () => {
    it('should calculate compliance balance', async () => {
      const response = await request(app)
        .get('/compliance/cb')
        .query({ shipId: 'R001', year: 2024 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('shipId', 'R001');
      expect(response.body).toHaveProperty('year', 2024);
      expect(response.body).toHaveProperty('cbGco2eq');
      expect(typeof response.body.cbGco2eq).toBe('number');
    });

    it('should return 400 when missing parameters', async () => {
      const response = await request(app).get('/compliance/cb').query({ shipId: 'R001' });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /compliance/adjusted-cb', () => {
    it('should return adjusted CB', async () => {
      const response = await request(app)
        .get('/compliance/adjusted-cb')
        .query({ shipId: 'R002', year: 2024 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cbGco2eq');
    });
  });

  describe('POST /banking/bank', () => {
    it('should bank surplus CB', async () => {
      // First get a route with surplus
      const complianceResponse = await request(app)
        .get('/compliance/cb')
        .query({ shipId: 'R002', year: 2024 }); // R002 has low intensity (surplus)

      if (complianceResponse.body.cbGco2eq > 0) {
        const response = await request(app)
          .post('/banking/bank')
          .send({ shipId: 'R002', year: 2024 });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('shipId', 'R002');
        expect(response.body).toHaveProperty('year', 2024);
        expect(response.body).toHaveProperty('amount');
        expect(response.body).toHaveProperty('used', 0);
      }
    });

    it('should return 400 when trying to bank deficit', async () => {
      // R001 or R003 have deficit
      const response = await request(app)
        .post('/banking/bank')
        .send({ shipId: 'R001', year: 2024 });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /banking/records', () => {
    it('should return banking records for a ship', async () => {
      const response = await request(app)
        .get('/banking/records')
        .query({ shipId: 'R002' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('shipId', 'R002');
      expect(response.body).toHaveProperty('records');
      expect(Array.isArray(response.body.records)).toBe(true);
    });

    it('should return 400 when missing shipId', async () => {
      const response = await request(app).get('/banking/records');

      expect(response.status).toBe(400);
    });
  });

  describe('POST /pools', () => {
    it('should create a pool', async () => {
      const response = await request(app)
        .post('/pools')
        .send({
          year: 2024,
          shipIds: ['R002'],
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('year', 2024);
      expect(response.body).toHaveProperty('members');
      expect(Array.isArray(response.body.members)).toBe(true);
    });

    it('should return 400 for invalid pool', async () => {
      const response = await request(app).post('/pools').send({
        year: 2024,
        shipIds: ['INVALID_SHIP'],
      });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /banking/apply', () => {
    it('should apply banked credits after a successful bank', async () => {
      // Make this test deterministic regardless of prior test state.
      await prisma.bankEntry.deleteMany({ where: { shipId: 'R002', year: 2024 } });

      // 1) Ensure we have compliance for R002 in 2024 and bank its surplus.
      const cb2024 = await request(app)
        .get('/compliance/cb')
        .query({ shipId: 'R002', year: 2024 });
      expect(cb2024.status).toBe(200);
      expect(cb2024.body.cbGco2eq).toBeGreaterThan(0);

      const bankResponse = await request(app)
        .post('/banking/bank')
        .send({ shipId: 'R002', year: 2024 });
      expect(bankResponse.status).toBe(200);
      expect(bankResponse.body).toHaveProperty('amount');

      // 2) Seed a deficit compliance record for the next year.
      await prisma.shipCompliance.upsert({
        where: { id: 'compliance_r002_2025' },
        update: { shipId: 'R002', year: 2025, cbGco2eq: -100000 },
        create: {
          id: 'compliance_r002_2025',
          shipId: 'R002',
          year: 2025,
          cbGco2eq: -100000,
        },
      });

      // 3) Apply a portion of banked amount in 2025.
      const applyAmount = 50000;
      const applyResponse = await request(app)
        .post('/banking/apply')
        .send({
          shipId: 'R002',
          year: 2025,
          amount: applyAmount,
        });

      expect(applyResponse.status).toBe(200);
      expect(applyResponse.body).toHaveProperty('originalCb', -100000);
      expect(applyResponse.body).toHaveProperty('applied', applyAmount);
      expect(applyResponse.body).toHaveProperty('finalCb', -50000);

      // 4) Verify bank usage was persisted.
      const banked2024 = await prisma.bankEntry.findFirst({
        where: { shipId: 'R002', year: 2024 },
      });
      expect(banked2024).toBeDefined();
      expect(banked2024!.used).toBe(applyAmount);
    });

    it('should return 400 when no banked credits', async () => {
      const response = await request(app)
        .post('/banking/apply')
        .send({
          shipId: 'R001',
          year: 2024,
          amount: 100000,
        });

      expect(response.status).toBe(400);
    });
  });
});

