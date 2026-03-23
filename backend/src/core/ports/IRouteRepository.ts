import { Route } from '../domain/routes';

export interface IRouteRepository {
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  setBaseline(id: string): Promise<void>;
  findBaseline(): Promise<Route | null>;
}