import { Request, Response } from 'express';
import { PoolService } from '../../../core/application/PoolService';

export class PoolController {
  constructor(private poolService: PoolService) {}

  createPool = async (req: Request, res: Response) => {
    const { year, shipIds } = req.body;
    try {
      const result = await this.poolService.createPool(year, shipIds);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  };
}
