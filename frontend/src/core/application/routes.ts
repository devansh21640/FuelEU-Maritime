import type { RouteRecord } from '../domain/types';
import type { IApiService } from '../ports/IApiService';

export async function fetchRoutes(api: IApiService): Promise<RouteRecord[]> {
  const routes = await api.getRoutes();
  return [...routes].sort((a, b) => a.routeId.localeCompare(b.routeId));
}

export async function assignBaseline(api: IApiService, routeId: string): Promise<string> {
  const response = await api.setBaseline(routeId);
  return response.message;
}
