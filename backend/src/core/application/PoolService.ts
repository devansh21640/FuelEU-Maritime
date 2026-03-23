import { IPoolRepository } from '../ports/IPoolRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';

export class PoolService {
  constructor(
    private poolRepo: IPoolRepository,
    private complianceRepo: IComplianceRepository
  ) {}

  async createPool(year: number, shipIds: string[]) {
    // 1. Fetch compliance needed
    const members = [];
    for (const shipId of shipIds) {
      const c = await this.complianceRepo.findByShipIdAndYear(shipId, year);
      if (!c) throw new Error(`Missing compliance for ${shipId}`);
      members.push({ shipId, cb: c.cbGco2eq });
    }

    // 2. Logic to allocate
    // Using the function from CreatePool.ts logic, embedded here for now or imported
    const allocated = this.allocatePoolLogic(members);

    // 3. Save
    return this.poolRepo.create(year, allocated.members.map(m => ({
      shipId: m.shipId,
      cbBefore: m.cb,
      cbAfter: m.cbAfter
    })));
  }

  private allocatePoolLogic(members: { shipId: string; cb: number }[]) {
    const total = members.reduce((sum, m) => sum + m.cb, 0);
    if (total < 0) throw new Error('Pool sum must be ≥ 0');

    // Deep copy to not mutate initial
    const result = members.map(m => ({ ...m, cbAfter: m.cb }));
    
    // Greedy algo: Sort descending (Surplus first)
    // But we need to track indices to map back if we cared, here objects are fine.
    // Let's iterate: find max surplus, give to max deficit.
    
    // Sort logic needs to be careful not to break the "deficit cannot exit worse" rule by blind reallocation.
    // The requirement says:
    // - Deficit ship cannot exit worse (cbAfter >= cbBefore)
    // - Surplus ship cannot exit negative (cbAfter >= 0)
    // - Sum(adjustedCB) >= 0 (Global pool constraint)

    // Simple strategy: pool all positive CBs into a "pot".
    // Distribute pot to cover negative CBs.
    // If pot > total deficit, everyone ends up >= 0.
    // The only check needed is that we don't take *more* than available surplus from a ship, 
    // which is naturally handled if we just pool the net sum.
    
    // Wait, Art 21 says "pooling of compliance balance".
    // Let's stick to the rule: "Surplus -> Deficit".
    
    // Create view of mutable objects
    const pool = result.map(p => ({ ...p })); 
    
    // Logic: 
    // While there is a deficit and there is a surplus:
    // Take from largest surplus, give to largest deficit.
    
    while(pool.some(p => p.cbAfter < 0) && pool.some(p => p.cbAfter > 0)) {
        const surplusIdx = pool.findIndex(p => p.cbAfter === Math.max(...pool.map(x => x.cbAfter)));
        const deficitIdx = pool.findIndex(p => p.cbAfter === Math.min(...pool.map(x => x.cbAfter)));

        if (surplusIdx === -1 || deficitIdx === -1 || pool[surplusIdx]?.cbAfter === undefined || pool[deficitIdx]?.cbAfter === undefined) {
          break; // Should not happen given while condition
        }

        if (pool[surplusIdx].cbAfter <= 0) break; // Should not happen given while condition

        const available = pool[surplusIdx].cbAfter;
        const needed = -pool[deficitIdx].cbAfter;

        const transfer = Math.min(available, needed);

        pool[surplusIdx].cbAfter -= transfer;
        pool[deficitIdx].cbAfter += transfer;
    }
    
    return { members: pool, poolSum: total };
  }
}
