import { IBankingRepository } from '../../../core/ports/IBankingRepository';
import { BankEntry } from '../../../core/domain/banking';
import { prisma } from '../../../infrastructure/db/prisma.service';

export class PrismaBankingRepository implements IBankingRepository {
  async findByShipIdAndYear(shipId: string, year: number): Promise<BankEntry | null> {
    return prisma.bankEntry.findFirst({
      where: { shipId, year }
    });
  }

  async findByShipId(shipId: string): Promise<BankEntry[]> {
    return prisma.bankEntry.findMany({
      where: { shipId },
      orderBy: { year: 'desc' }
    });
  }

  async save(entry: Omit<BankEntry, 'id'>): Promise<BankEntry> {
    return prisma.bankEntry.create({ data: {
      ...entry,
      used: entry.used || 0
    }});
  }

  async updateUsage(id: string, used: number): Promise<BankEntry> {
    return prisma.bankEntry.update({
      where: { id },
      data: { used }
    });
  }
}
