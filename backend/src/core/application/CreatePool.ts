export function allocatePool(members: { shipId: string; cb: number }[]) {
  const total = members.reduce((sum, m) => sum + m.cb, 0);
  if (total < 0) throw new Error('Pool sum must be ≥ 0');

  const sorted = [...members].sort((a, b) => b.cb - a.cb);
  const result = sorted.map(m => ({ ...m, cbAfter: m.cb }));

  // Greedy: surplus ships cover deficits
  for (let i = 0; i < result.length; i++) {
    for (let j = result.length - 1; j > i; j--) {
      const surplus = result[i];
      const deficit = result[j];
      if (!surplus || !deficit) continue;

      if (surplus.cbAfter > 0 && deficit.cbAfter < 0) {
        const transfer = Math.min(surplus.cbAfter, -deficit.cbAfter);
        surplus.cbAfter -= transfer;
        deficit.cbAfter += transfer;
      }
    }
  }

  // Validate: surplus ship can't go negative, deficit can't get worse
  result.forEach((m) => {
    if (m.cb > 0 && m.cbAfter < 0)
      throw new Error(`Surplus ship ${m.shipId} exits negative`);
    if (m.cb < 0 && m.cbAfter < m.cb)
      throw new Error(`Deficit ship ${m.shipId} exits worse`);
  });

  return { members: result, poolSum: total };
}