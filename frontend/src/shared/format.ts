export function formatNumber(value: number, fractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatSigned(value: number, fractionDigits = 2): string {
  const formatted = formatNumber(Math.abs(value), fractionDigits);
  return value >= 0 ? `+${formatted}` : `-${formatted}`;
}
