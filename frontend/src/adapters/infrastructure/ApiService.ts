import axios from 'axios';
import type {
  BankApplyResult,
  BankEntry,
  ComparisonResult,
  ComplianceBalance,
  PoolResult,
  RouteRecord,
} from '../../core/domain/types';
import type { IApiService } from '../../core/ports/IApiService';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const api = axios.create({ baseURL });

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        return Promise.reject(
          new Error(`Cannot reach backend at ${baseURL}. Make sure the API server is running.`),
        );
      }

      const payload = error.response.data as { error?: string; message?: string } | undefined;
      const apiMessage = payload?.error ?? payload?.message;

      if (apiMessage) {
        return Promise.reject(new Error(apiMessage));
      }

      return Promise.reject(new Error(`API request failed with status ${error.response.status}.`));
    }

    return Promise.reject(new Error('Unexpected API error.'));
  },
);

export class ApiService implements IApiService {
  async getRoutes(): Promise<RouteRecord[]> {
    return (await api.get<RouteRecord[]>('/routes')).data;
  }

  async setBaseline(id: string): Promise<{ message: string }> {
    return (await api.post<{ message: string }>(`/routes/${id}/baseline`)).data;
  }

  async getComparison(): Promise<ComparisonResult> {
    return (await api.get<ComparisonResult>('/routes/comparison')).data;
  }

  async getCB(shipId: string, year: number): Promise<ComplianceBalance> {
    return (await api.get<ComplianceBalance>('/compliance/cb', { params: { shipId, year } })).data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    return (
      await api.get<ComplianceBalance>('/compliance/adjusted-cb', { params: { shipId, year } })
    ).data;
  }

  async bankSurplus(payload: { shipId: string; year: number }): Promise<BankEntry> {
    return (await api.post<BankEntry>('/banking/bank', payload)).data;
  }

  async applyBanked(payload: {
    shipId: string;
    year: number;
    amount: number;
  }): Promise<BankApplyResult> {
    return (await api.post<BankApplyResult>('/banking/apply', payload)).data;
  }

  async getBankRecords(shipId: string, year?: number): Promise<{ shipId: string; records: BankEntry[] }> {
    return (await api.get<{ shipId: string; records: BankEntry[] }>('/banking/records', { params: { shipId, year } })).data;
  }

  async createPool(payload: { year: number; shipIds: string[] }): Promise<PoolResult> {
    return (await api.post<PoolResult>('/pools', payload)).data;
  }
}