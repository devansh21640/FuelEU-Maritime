const TARGET_INTENSITY = 89.3368; // gCO2e/MJ (2025 target)
const ENERGY_FACTOR = 41000;      // MJ per tonne fuel

export function computeComplianceBalance(route: {
  ghgIntensity: number;
  fuelConsumption: number;
}): number {
  const energyInScope = route.fuelConsumption * ENERGY_FACTOR;
  return (TARGET_INTENSITY - route.ghgIntensity) * energyInScope;
  // Positive = Surplus, Negative = Deficit
}