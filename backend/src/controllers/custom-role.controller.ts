import { Request, Response, NextFunction } from 'express';
import { CustomRoleService } from '../services/custom-role.service';
import { logger } from '../utils/logger';

export class CustomRoleController {
  // POST /api/custom-roles - Create custom role (US-22)
  static async createCustomRole(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { tenantId, name, description, permissions } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId || !name || !permissions) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const customRole = await CustomRoleService.createCustomRole(userId, {
        tenantId,
        name,
        description,
        permissions,
      });

      res.status(201).json(customRole);
    } catch (error: any) {
      logger.error('Create custom role error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to create custom roles') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'A custom role with this name already exists') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }

  // GET /api/custom-roles?tenantId=xxx - Get all custom roles for tenant
  static async getCustomRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const customRoles = await CustomRoleService.getCustomRoles(userId, tenantId as string);

      res.status(200).json(customRoles);
    } catch (error: any) {
      logger.error('Get custom roles error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  // PUT /api/custom-roles/:id - Update custom role
  static async updateCustomRole(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { id: customRoleId } = req.params;
      const { tenantId, name, description, permissions } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const customRole = await CustomRoleService.updateCustomRole(userId, customRoleId, tenantId, {
        name,
        description,
        permissions,
      });

      res.status(200).json(customRole);
    } catch (error: any) {
      logger.error('Update custom role error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to manage custom roles') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Custom role not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'A custom role with this name already exists') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }

  // DELETE /api/custom-roles/:id - Delete custom role
  static async deleteCustomRole(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { id: customRoleId } = req.params;
      const { tenantId } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const result = await CustomRoleService.deleteCustomRole(userId, customRoleId, tenantId as string);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Delete custom role error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to delete custom roles') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Custom role not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('Cannot delete custom role')) {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }
}
