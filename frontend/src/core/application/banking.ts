import type { IApiService } from '../ports/IApiService';

export interface BankingKpis {
  cbBefore: number;
  applied: number;
  cbAfter: number;
}

export async function fetchComplianceBalance(api: IApiService, shipId: string, year: number) {
  return api.getCB(shipId, year);
}

export async function bankCurrentSurplus(api: IApiService, shipId: string, year: number) {
  return api.bankSurplus({ shipId, year });
}

export async function applyBankedSurplus(
  api: IApiService,
  shipId: string,
  year: number,
  amount: number,
) {
  return api.applyBanked({ shipId, year, amount });
}

export function deriveBankingKpis(cbBefore: number, applied: number): BankingKpis {
  return {
    cbBefore,
    applied,
    cbAfter: cbBefore + applied,
  };
}
