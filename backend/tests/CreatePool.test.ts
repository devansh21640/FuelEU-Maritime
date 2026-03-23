import { allocatePool } from '../src/core/application/CreatePool';

describe('AllocatePool', () => {
  it('should throw error if total pool sum is negative', () => {
    const members = [
      { shipId: 'S1', cb: 100000 },
      { shipId: 'S2', cb: -200000 },
      { shipId: 'S3', cb: 50000 },
    ];

    expect(() => allocatePool(members)).toThrow('Pool sum must be ≥ 0');
  });

  it('should allocate surplus to deficit ships', () => {
    const members = [
      { shipId: 'S1', cb: 200000 },   // Surplus
      { shipId: 'S2', cb: -100000 },  // Deficit
    ];

    const result = allocatePool(members);

    expect(result.poolSum).toBe(100000);
    expect(result.members[0]!.cbAfter).toBeLessThan(result.members[0]!.cb);
    expect(result.members[1]!.cbAfter).toBeGreaterThan(result.members[1]!.cb);
  });

  it('should not make surplus ships negative', () => {
    const members = [
      { shipId: 'S1', cb: 100000 },   // Surplus
      { shipId: 'S2', cb: -100000 },  // Deficit
    ];

    const result = allocatePool(members);

    expect(result.members[0]!.cbAfter).toBeGreaterThanOrEqual(0);
  });

  it('should not make deficit ships worse', () => {
    const members = [
      { shipId: 'S1', cb: 100000 },
      { shipId: 'S2', cb: -50000 },
    ];

    const result = allocatePool(members);

    expect(result.members[1]!.cbAfter).toBeGreaterThanOrEqual(result.members[1]!.cb);
  });

  it('should handle multiple surpluses and deficits', () => {
    const members = [
      { shipId: 'S1', cb: 300000 },   // Large surplus
      { shipId: 'S2', cb: 100000 },   // Small surplus
      { shipId: 'S3', cb: -200000 },  // Large deficit
      { shipId: 'S4', cb: -100000 },  // Small deficit
    ];

    const result = allocatePool(members);

    expect(result.poolSum).toBe(100000);
    // All should end with non-negative CB
    result.members.forEach(member => {
      if (member.cb >= 0) {
        // Surplus ships should not go negative
        expect(member.cbAfter).toBeGreaterThanOrEqual(0);
      } else {
        // Deficit ships should not get worse
        expect(member.cbAfter).toBeGreaterThanOrEqual(member.cb);
      }
    });
  });

  it('should perfectly balance when surplus equals deficit', () => {
    const members = [
      { shipId: 'S1', cb: 100000 },
      { shipId: 'S2', cb: -100000 },
    ];

    const result = allocatePool(members);

    expect(result.members[0]!.cbAfter).toBe(0);
    expect(result.members[1]!.cbAfter).toBe(0);
  });

  it('should handle zero balance ships', () => {
    const members = [
      { shipId: 'S1', cb: 0 },
      { shipId: 'S2', cb: 0 },
    ];

    const result = allocatePool(members);

    expect(result.poolSum).toBe(0);
    expect(result.members[0]!.cbAfter).toBe(0);
    expect(result.members[1]!.cbAfter).toBe(0);
  });

  it('should handle all surplus members', () => {
    const members = [
      { shipId: 'S1', cb: 100000 },
      { shipId: 'S2', cb: 200000 },
    ];

    const result = allocatePool(members);
    const s1 = result.members.find(m => m.shipId === 'S1');
    const s2 = result.members.find(m => m.shipId === 'S2');

    // No allocation needed, all should remain same
    expect(s1).toBeDefined();
    expect(s2).toBeDefined();
    expect(s1!.cbAfter).toBe(100000);
    expect(s2!.cbAfter).toBe(200000);
  });

  it('should handle all deficit members when pool sum is zero', () => {
    // This shouldn't happen per spec (sum must be >= 0)
    // but if it does, should error
    const members = [
      { shipId: 'S1', cb: -100000 },
      { shipId: 'S2', cb: -200000 },
    ];

    expect(() => allocatePool(members)).toThrow('Pool sum must be ≥ 0');
  });
});
