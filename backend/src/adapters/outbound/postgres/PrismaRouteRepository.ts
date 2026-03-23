import { IRouteRepository } from '../../../core/ports/IRouteRepository';
import { Route } from '../../../core/domain/routes';
import { prisma } from '../../../infrastructure/db/prisma.service';

export class PrismaRouteRepository implements IRouteRepository {
  async findAll(): Promise<Route[]> {
    return prisma.route.findMany();
  }

  async findById(id: string): Promise<Route | null> {
    return prisma.route.findUnique({ where: { routeId: id } });
  }

  async setBaseline(id: string): Promise<void> {
    // Reset any existing baseline first to ensure only one (optional rule, but good for simplicity)
    await prisma.route.updateMany({ data: { isBaseline: false } });
    await prisma.route.update({
      where: { routeId: id },
      data: { isBaseline: true }
    });
  }

  async findBaseline(): Promise<Route | null> {
    return prisma.route.findFirst({ where: { isBaseline: true } });
  }

  // Helper for seeding or creating
  async create(route: Route): Promise<Route> {
    return prisma.route.create({ data: route });
  }
}
