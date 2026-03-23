import { IBankingRepository } from '../ports/IBankingRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';

export class BankingService {
  constructor(
    private bankingRepo: IBankingRepository,
    private complianceRepo: IComplianceRepository
  ) {}

  async bankSurplus(shipId: string, year: number) {
    const compliance = await this.complianceRepo.findByShipIdAndYear(shipId, year);
    if (!compliance) throw new Error('No compliance record found');
    
    if (compliance.cbGco2eq <= 0) throw new Error('Cannot bank deficit or zero balance');

    return this.bankingRepo.save({
      shipId,
      year,
      amount: compliance.cbGco2eq,
      used: 0
    });
  }

  async applyBanked(shipId: string, currentYear: number, amountToApply: number) {
    const compliance = await this.complianceRepo.findByShipIdAndYear(shipId, currentYear);
    if (!compliance) throw new Error('Compliance record needed');
    if (compliance.cbGco2eq >= 0) throw new Error('Surplus ships do not need banking');

    // Find banked from previous year (simplification: just find any available banked amount)
    // Spec says bank entries allow carrying over.
    // We'll search for banked amount from year-1 or just any available.
    // Assuming simple look up for now.
    const banked = await this.bankingRepo.findByShipIdAndYear(shipId, currentYear - 1);

    if (!banked) throw new Error('No banked surplus found');

    const available = banked.amount - banked.used;
    if (amountToApply > available) throw new Error('Insufficient banked amount');

    // Update usage
    await this.bankingRepo.updateUsage(banked.id, banked.used + amountToApply);

    // Return updated virtual status (not modifying the original compliance record's base CB)
    return {
      originalCb: compliance.cbGco2eq,
      applied: amountToApply,
      finalCb: compliance.cbGco2eq + amountToApply
    };
  }

  async getRecords(shipId: string) {
    return this.bankingRepo.findByShipId(shipId);
  }
}
