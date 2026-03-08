import { Request, Response, NextFunction } from 'express';
import { TenantService } from '../services/tenant.service';
import { logger } from '../utils/logger';

export class TenantController {
  // US-004: Create tenant (Platform Admin)
  static async createTenant(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      logger.info('Create tenant request body:', req.body);

      const { name, siret, address, phone, email } = req.body;

      if (!name) {
        logger.error('Missing required field: name');
        return res.status(400).json({ error: 'Missing required fields: name is required' });
      }

      const tenant = await TenantService.createTenant({
        name,
        siret,
        address,
        phone,
        email,
        ownerId: userId, // Use the authenticated user as owner
      });

      res.status(201).json(tenant);
    } catch (error: any) {
      logger.error('Create tenant error:', error);
      return next(error);
    }
  }

  // US-005: Update tenant configuration
  static async updateTenant(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const tenant = await TenantService.updateTenant(tenantId, userId, req.body);

      return res.status(200).json(tenant);
    } catch (error: any) {
      logger.error('Update tenant error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Tenant not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async getTenant(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const tenant = await TenantService.getTenant(tenantId, userId);

      res.status(200).json(tenant);
    } catch (error: any) {
      logger.error('Get tenant error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Tenant not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async getUserTenants(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const tenants = await TenantService.getUserTenants(userId);

      res.status(200).json(tenants);
    } catch (error: any) {
      logger.error('Get user tenants error:', error);
      return next(error);
    }
  }

  static async getTenantUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const users = await TenantService.getTenantUsers(tenantId, userId);

      res.status(200).json(users);
    } catch (error: any) {
      logger.error('Get tenant users error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }
}
