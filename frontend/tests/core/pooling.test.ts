import { describe, expect, it } from 'vitest';
import { validateAndPreviewPool } from '../../src/core/application/pooling';

describe('validateAndPreviewPool', () => {
  it('rejects pools with fewer than two members', () => {
    const result = validateAndPreviewPool([{ shipId: 'R001', cbBefore: 100, cbAfter: 100 }]);

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('At least two ships are required to create a pool.');
  });

  it('rejects pools with negative total sum', () => {
    const result = validateAndPreviewPool([
      { shipId: 'R001', cbBefore: -400, cbAfter: -400 },
      { shipId: 'R002', cbBefore: 100, cbAfter: 100 },
    ]);

    expect(result.isValid).toBe(false);
    expect(result.poolSum).toBe(-300);
    expect(result.errors).toContain('Pool sum must be greater than or equal to zero.');
  });

  it('allocates surplus to deficits while keeping rules valid', () => {
    const result = validateAndPreviewPool([
      { shipId: 'R001', cbBefore: 500, cbAfter: 500 },
      { shipId: 'R002', cbBefore: -300, cbAfter: -300 },
      { shipId: 'R003', cbBefore: 50, cbAfter: 50 },
    ]);

    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);

    const deficitShip = result.members.find((m) => m.shipId === 'R002');
    const surplusShip = result.members.find((m) => m.shipId === 'R001');

    expect(deficitShip?.cbAfter).toBe(0);
    expect(surplusShip?.cbAfter).toBe(200);
  });
});
