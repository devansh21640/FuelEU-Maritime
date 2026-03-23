import { IPoolRepository } from '../../../core/ports/IPoolRepository';
import { Pool, PoolMember } from '../../../core/domain/pool';
import { prisma } from '../../../infrastructure/db/prisma.service';

export class PrismaPoolRepository implements IPoolRepository {
  async create(year: number, members: Omit<PoolMember, 'id' | 'poolId' | 'pool'>[]): Promise<Pool> {
    return prisma.pool.create({
      data: {
        year,
        members: {
          create: members
        }
      },
      include: {
        members: true
      }
    });
  }
}
