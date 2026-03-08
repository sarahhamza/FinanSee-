import { Request, Response, NextFunction } from 'express';
import { TaxRateService } from '../services/tax-rate.service';
import { logger } from '../utils/logger';

export class TaxRateController {
  // POST /api/tax-rates - Create tax rate (US-16)
  static async createTaxRate(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { tenantId, name, rate, isDefault } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId || !name || rate === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const taxRate = await TaxRateService.createTaxRate(userId, {
        tenantId,
        name,
        rate,
        isDefault,
      });

      res.status(201).json(taxRate);
    } catch (error: any) {
      logger.error('Create tax rate error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to manage tax rates') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  // GET /api/tax-rates?tenantId=xxx - Get all tax rates for tenant
  static async getTaxRates(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const taxRates = await TaxRateService.getTaxRates(userId, tenantId as string);

      res.status(200).json(taxRates);
    } catch (error: any) {
      logger.error('Get tax rates error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  // PUT /api/tax-rates/:id - Update tax rate
  static async updateTaxRate(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { id: taxRateId } = req.params;
      const { tenantId, name, rate, isDefault } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const taxRate = await TaxRateService.updateTaxRate(userId, taxRateId, tenantId, {
        name,
        rate,
        isDefault,
      });

      res.status(200).json(taxRate);
    } catch (error: any) {
      logger.error('Update tax rate error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to manage tax rates') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Tax rate not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  // DELETE /api/tax-rates/:id - Delete tax rate
  static async deleteTaxRate(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { id: taxRateId } = req.params;
      const { tenantId } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const result = await TaxRateService.deleteTaxRate(userId, taxRateId, tenantId as string);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Delete tax rate error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to manage tax rates') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Tax rate not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }
}
