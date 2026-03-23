import { computeComplianceBalance } from '../src/core/application/ComputeCB';

describe('ComputeComplianceBalance', () => {
  const TARGET_INTENSITY = 89.3368;
  const ENERGY_FACTOR = 41000;

  it('should calculate positive CB for low intensity routes', () => {
    const route = {
      ghgIntensity: 85.0,
      fuelConsumption: 5000,
    };

    const cb = computeComplianceBalance(route);
    const expected = (TARGET_INTENSITY - 85.0) * 5000 * ENERGY_FACTOR;

    expect(cb).toBeCloseTo(expected, 0);
    expect(cb).toBeGreaterThan(0); // Should be surplus
  });

  it('should calculate negative CB for high intensity routes', () => {
    const route = {
      ghgIntensity: 93.5,
      fuelConsumption: 5100,
    };

    const cb = computeComplianceBalance(route);
    const expected = (TARGET_INTENSITY - 93.5) * 5100 * ENERGY_FACTOR;

    expect(cb).toBeCloseTo(expected, 0);
    expect(cb).toBeLessThan(0); // Should be deficit
  });

  it('should calculate zero CB when intensity equals target', () => {
    const route = {
      ghgIntensity: TARGET_INTENSITY,
      fuelConsumption: 5000,
    };

    const cb = computeComplianceBalance(route);

    expect(cb).toBeCloseTo(0, 0);
  });

  it('should scale with fuel consumption', () => {
    const baseRoute = {
      ghgIntensity: 88.0,
      fuelConsumption: 1000,
    };

    const doubleRoute = {
      ghgIntensity: 88.0,
      fuelConsumption: 2000,
    };

    const baseCB = computeComplianceBalance(baseRoute);
    const doubleCB = computeComplianceBalance(doubleRoute);

    expect(doubleCB).toBeCloseTo(baseCB * 2, 0);
  });

  it('should handle all seeded routes', () => {
    const routes = [
      { ghgIntensity: 91.0, fuelConsumption: 5000 },  // R001
      { ghgIntensity: 88.0, fuelConsumption: 4800 },  // R002
      { ghgIntensity: 93.5, fuelConsumption: 5100 },  // R003
      { ghgIntensity: 89.2, fuelConsumption: 4900 },  // R004
      { ghgIntensity: 90.5, fuelConsumption: 4950 },  // R005
    ];

    const results = routes.map(computeComplianceBalance);

    // R001: Should be negative (above target)
    expect(results[0]).toBeLessThan(0);
    // R002: Should be positive (below target)
    expect(results[1]).toBeGreaterThan(0);
    // R003: Should be negative (well above target)
    expect(results[2]).toBeLessThan(0);
    // R004: Should be positive (slightly above target)
    expect(results[3]).toBeGreaterThan(0);
    // R005: Should be negative (above target)
    expect(results[4]).toBeLessThan(0);
  });
});
