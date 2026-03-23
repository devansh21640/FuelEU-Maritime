import { describe, expect, it, vi } from 'vitest';
import {
  applyBankedSurplus,
  bankCurrentSurplus,
  deriveBankingKpis,
  fetchComplianceBalance,
} from '../../src/core/application/banking';
import type { IApiService } from '../../src/core/ports/IApiService';

function createApiMock(): IApiService {
  return {
    getRoutes: vi.fn(),
    setBaseline: vi.fn(),
    getComparison: vi.fn(),
    getCB: vi.fn(),
    getAdjustedCB: vi.fn(),
    bankSurplus: vi.fn(),
    applyBanked: vi.fn(),
    getBankRecords: vi.fn(),
    createPool: vi.fn(),
  } as unknown as IApiService;
}

describe('banking use-cases', () => {
  it('derives KPIs correctly', () => {
    expect(deriveBankingKpis(-200, 120)).toEqual({
      cbBefore: -200,
      applied: 120,
      cbAfter: -80,
    });
  });

  it('delegates compliance fetch to api port', async () => {
    const api = createApiMock();
    vi.mocked(api.getCB).mockResolvedValueOnce({ id: '1', shipId: 'R001', year: 2024, cbGco2eq: 42 });

    const result = await fetchComplianceBalance(api, 'R001', 2024);

    expect(api.getCB).toHaveBeenCalledWith('R001', 2024);
    expect(result.cbGco2eq).toBe(42);
  });

  it('delegates bank and apply actions to api port', async () => {
    const api = createApiMock();
    vi.mocked(api.bankSurplus).mockResolvedValueOnce({ id: 'b1', shipId: 'R001', year: 2024, amount: 99, used: 0 });
    vi.mocked(api.applyBanked).mockResolvedValueOnce({ originalCb: -100, applied: 20, finalCb: -80 });

    const banked = await bankCurrentSurplus(api, 'R001', 2024);
    const applied = await applyBankedSurplus(api, 'R001', 2025, 20);

    expect(api.bankSurplus).toHaveBeenCalledWith({ shipId: 'R001', year: 2024 });
    expect(api.applyBanked).toHaveBeenCalledWith({ shipId: 'R001', year: 2025, amount: 20 });
    expect(banked.amount).toBe(99);
    expect(applied.finalCb).toBe(-80);
  });
});
