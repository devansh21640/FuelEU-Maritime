import { Pool, PoolMember } from '../domain/pool';

export interface IPoolRepository {
  create(year: number, members: Omit<PoolMember, 'id' | 'poolId' | 'pool'>[]): Promise<Pool>;
}
