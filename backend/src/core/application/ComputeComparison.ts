// Formula: percentDiff = ((comparison / baseline) - 1) * 100
// Target default is also used for boolean checks if needed.

export function computeComparison(baselineIntensity: number, comparisonIntensity: number) {
  const percentDiff = ((comparisonIntensity / baselineIntensity) - 1) * 100;
  const compliant = comparisonIntensity <= 89.3368; // Hardcoded target for now per spec

  return { percentDiff, compliant };
}
