import { IComplianceRepository } from '../../../core/ports/IComplianceRepository';
import { ShipCompliance } from '../../../core/domain/compliance';
import { prisma } from '../../../infrastructure/db/prisma.service';

export class PrismaComplianceRepository implements IComplianceRepository {
  async findByShipIdAndYear(shipId: string, year: number): Promise<ShipCompliance | null> {
    return prisma.shipCompliance.findFirst({
      where: { shipId, year }
    });
  }

  async save(compliance: Omit<ShipCompliance, 'id'>): Promise<ShipCompliance> {
    const existing = await this.findByShipIdAndYear(compliance.shipId, compliance.year);
    if (existing) {
      return prisma.shipCompliance.update({
        where: { id: existing.id },
        data: compliance
      });
    }
    return prisma.shipCompliance.create({ data: compliance });
  }
}
