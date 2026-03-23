import type { ComparisonResult } from '../domain/types';
import type { IApiService } from '../ports/IApiService';

export const TARGET_INTENSITY = 89.3368;

export async function fetchComparison(api: IApiService): Promise<ComparisonResult> {
  return api.getComparison();
}
