import type {
  BankApplyResult,
  BankEntry,
  ComparisonResult,
  ComplianceBalance,
  PoolResult,
  RouteRecord,
} from '../domain/types';

export interface IApiService {
  getRoutes(): Promise<RouteRecord[]>;
  setBaseline(routeId: string): Promise<{ message: string }>;
  getComparison(): Promise<ComparisonResult>;
  getCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
  bankSurplus(payload: { shipId: string; year: number }): Promise<BankEntry>;
  applyBanked(payload: {
    shipId: string;
    year: number;
    amount: number;
  }): Promise<BankApplyResult>;
  getBankRecords(shipId: string, year?: number): Promise<{ shipId: string; records: BankEntry[] }>;
  createPool(payload: { year: number; shipIds: string[] }): Promise<PoolResult>;
}
