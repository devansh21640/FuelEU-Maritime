import type { PoolMemberView, PoolValidation } from '../domain/types';
import type { IApiService } from '../ports/IApiService';

export async function fetchAdjustedMembers(
  api: IApiService,
  shipIds: string[],
  year: number,
): Promise<PoolMemberView[]> {
  const balances = await Promise.all(
    shipIds.map(async (shipId) => {
      const compliance = await api.getAdjustedCB(shipId, year);
      return {
        shipId,
        cbBefore: compliance.cbGco2eq,
        cbAfter: compliance.cbGco2eq,
      };
    }),
  );

  return balances;
}

export function validateAndPreviewPool(members: PoolMemberView[]): PoolValidation {
  const poolSum = members.reduce((sum, member) => sum + member.cbBefore, 0);
  const errors: string[] = [];

  if (members.length < 2) {
    errors.push('At least two ships are required to create a pool.');
  }

  if (poolSum < 0) {
    errors.push('Pool sum must be greater than or equal to zero.');
  }

  const preview = members.map((member) => ({ ...member, cbAfter: member.cbBefore }));

  while (preview.some((m) => m.cbAfter < 0) && preview.some((m) => m.cbAfter > 0)) {
    const maxSurplus = preview.reduce((best, current) =>
      current.cbAfter > best.cbAfter ? current : best,
    );
    const maxDeficit = preview.reduce((worst, current) =>
      current.cbAfter < worst.cbAfter ? current : worst,
    );

    if (maxSurplus.cbAfter <= 0 || maxDeficit.cbAfter >= 0) {
      break;
    }

    const transfer = Math.min(maxSurplus.cbAfter, -maxDeficit.cbAfter);
    maxSurplus.cbAfter -= transfer;
    maxDeficit.cbAfter += transfer;
  }

  for (const member of preview) {
    const original = members.find((m) => m.shipId === member.shipId);
    if (!original) {
      continue;
    }

    if (original.cbBefore < 0 && member.cbAfter < original.cbBefore) {
      errors.push(`Deficit ship ${member.shipId} exits worse than before.`);
    }

    if (original.cbBefore > 0 && member.cbAfter < 0) {
      errors.push(`Surplus ship ${member.shipId} exits with negative balance.`);
    }
  }

  return {
    isValid: errors.length === 0,
    poolSum,
    members: preview,
    errors,
  };
}

export async function createPool(api: IApiService, year: number, shipIds: string[]) {
  return api.createPool({ year, shipIds });
}
