import { ShipCompliance } from '../domain/compliance';

export interface IComplianceRepository {
  findByShipIdAndYear(shipId: string, year: number): Promise<ShipCompliance | null>;
  save(compliance: Omit<ShipCompliance, 'id'>): Promise<ShipCompliance>;
}
