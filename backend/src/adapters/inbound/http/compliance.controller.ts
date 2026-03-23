import { Request, Response } from 'express';
import { ComplianceService } from '../../../core/application/ComplianceService';

export class ComplianceController {
  constructor(private complianceService: ComplianceService) {}

  getCB = async (req: Request, res: Response) => {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      res.status(400).json({ error: 'Missing shipId or year' });
      return;
    }

    try {
      const cb = await this.complianceService.getComplianceBalance(String(shipId), Number(year));
      res.json(cb);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };

  // Simplified adjusted CB for now just returns base CB,
  // needs to be enhanced with BankingService integration if time permits
  getAdjustedCB = async (req: Request, res: Response) => {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        res.status(400).json({ error: 'Missing shipId or year' });
        return;
      }

      try {
        const cb = await this.complianceService.getAdjustedCB(String(shipId), Number(year));
        res.json(cb);
      } catch (err: any) {
        res.status(500).json({ error: err.message });
      }
  };
}
