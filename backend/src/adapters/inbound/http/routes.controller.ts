import { Request, Response } from 'express';
import { IRouteRepository } from '../../../core/ports/IRouteRepository';
import { computeComparison } from '../../../core/application/ComputeComparison';

export class RoutesController {
  constructor(private routeRepo: IRouteRepository) {}

  getAll = async (req: Request, res: Response) => {
    const routes = await this.routeRepo.findAll();
    res.json(routes);
  };

  setBaseline = async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      res.status(400).json({ error: 'Invalid route id' });
      return;
    }
    await this.routeRepo.setBaseline(id);
    res.json({ message: `Route ${id} set as baseline` });
  };

  getComparison = async (req: Request, res: Response) => {
    const baseline = await this.routeRepo.findBaseline();
    if (!baseline) {
       res.status(404).json({ error: 'No baseline set' });
       return;
    }

    const routes = await this.routeRepo.findAll();
    const comparison = routes.map(r => {
      // Logic: compare r to baseline
      // If r is baseline, diff is 0
      const { percentDiff, compliant } = computeComparison(baseline.ghgIntensity, r.ghgIntensity);
      return {
        ...r,
        percentDiff: r.id === baseline.id ? 0 : percentDiff,
        compliant
      };
    });

    res.json({ baselineId: baseline.routeId, comparison });
  };
}
