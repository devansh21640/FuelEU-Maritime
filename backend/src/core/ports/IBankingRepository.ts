import { BankEntry } from '../domain/banking';

export interface IBankingRepository {
  findByShipIdAndYear(shipId: string, year: number): Promise<BankEntry | null>;
  findByShipId(shipId: string): Promise<BankEntry[]>;
  save(entry: Omit<BankEntry, 'id'>): Promise<BankEntry>;
  updateUsage(id: string, usedCheck: number): Promise<BankEntry>;
}
