export interface RouteRecord {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
}

export interface ComparisonRow extends RouteRecord {
  percentDiff: number;
  compliant: boolean;
}

export interface ComparisonResult {
  baselineId: string;
  comparison: ComparisonRow[];
}

export interface ComplianceBalance {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number;
  isAdjusted?: boolean;
}

export interface BankEntry {
  id: string;
  shipId: string;
  year: number;
  amount: number;
  used: number;
}

export interface BankApplyResult {
  originalCb: number;
  applied: number;
  finalCb: number;
}

export interface PoolMemberView {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface PoolResult {
  id: string;
  year: number;
  createdAt: string;
  members: Array<{
    id: string;
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }>;
}

export interface PoolValidation {
  isValid: boolean;
  poolSum: number;
  members: PoolMemberView[];
  errors: string[];
}
