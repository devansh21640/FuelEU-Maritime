import { IRouteRepository } from '../ports/IRouteRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';
import { IBankingRepository } from '../ports/IBankingRepository';
import { computeComplianceBalance } from './ComputeCB';

export class ComplianceService {
  constructor(
    private routeRepo: IRouteRepository,
    private complianceRepo: IComplianceRepository,
    private bankingRepo?: IBankingRepository
  ) {}

  async getComplianceBalance(shipId: string, year: number) {
    // 1. Check if already computed
    const existing = await this.complianceRepo.findByShipIdAndYear(shipId, year);
    if (existing) return existing;

    // 2. Fetch route data
    const route = await this.routeRepo.findById(shipId); // Assuming shipId maps to routeId for simplicity
    if (!route) throw new Error('Route/Ship not found');

    // 3. Compute
    const cb = computeComplianceBalance(route);

    // 4. Save
    return this.complianceRepo.save({
      shipId,
      year,
      cbGco2eq: cb
    });
  }

  async getAdjustedCB(shipId: string, year: number) {
    // 1. Get base CB
    const baseCompliance = await this.getComplianceBalance(shipId, year);

    // 2. If no banking repo available, return base CB
    if (!this.bankingRepo) return baseCompliance;

    // 3. Find applied banking from previous year
    const banked = await this.bankingRepo.findByShipIdAndYear(shipId, year - 1);
    if (!banked) {
      // No banked credits available, return base CB
      return baseCompliance;
    }

    // 4. Calculate adjusted CB = base CB + applied amount
    const appliedAmount = banked.used; // Amount already applied
    const adjustedCB = {
      ...baseCompliance,
      cbGco2eq: baseCompliance.cbGco2eq + appliedAmount,
      isAdjusted: true
    };

    return adjustedCB;
  }
}
