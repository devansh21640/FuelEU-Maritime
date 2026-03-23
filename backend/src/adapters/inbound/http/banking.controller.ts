import { Request, Response } from 'express';
import { BankingService } from '../../../core/application/BankingService';

export class BankingController {
  constructor(private bankingService: BankingService) {}

  bankSurplus = async (req: Request, res: Response) => {
    const { shipId, year } = req.body;
    try {
      const result = await this.bankingService.bankSurplus(shipId, year);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  };

  applyBanked = async (req: Request, res: Response) => {
    const { shipId, year, amount } = req.body;
    try {
      const result = await this.bankingService.applyBanked(shipId, year, amount);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  };

  getRecords = async (req: Request, res: Response) => {
    const { shipId } = req.query;
    if (!shipId || typeof shipId !== 'string') {
      res.status(400).json({ error: 'Missing or invalid shipId' });
      return;
    }
    try {
      const records = await this.bankingService.getRecords(shipId);
      res.json({ shipId, records });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  };
};
