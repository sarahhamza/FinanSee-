import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { logger } from '../utils/logger';

export class UserController {
  // US-007: Update user role
  static async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: targetUserId } = req.params;
      const { tenantId, roleId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId || !roleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const result = await UserService.updateUserRole(userId, targetUserId, tenantId, roleId);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Update user role error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to manage roles') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'User not found in this tenant' || error.message === 'Role not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async getTenantUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const users = await UserService.getTenantUsers(tenantId as string, userId);

      res.status(200).json(users);
    } catch (error: any) {
      logger.error('Get tenant users error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async getRoles(_req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await UserService.getRoles();
      res.status(200).json(roles);
    } catch (error: any) {
      logger.error('Get roles error:', error);
      return next(error);
    }
  }

  // US-21: Remove user from tenant
  static async removeUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: targetUserId } = req.params;
      const { tenantId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!tenantId) {
        return res.status(400).json({ error: 'Missing tenantId' });
      }

      const result = await UserService.removeUserFromTenant(userId, targetUserId, tenantId);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Remove user error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to remove users') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'User not found in this tenant') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Business Owner cannot be removed from the tenant') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }

  // Update user profile
  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: targetUserId } = req.params;
      const userId = req.user?.userId;
      const { firstName, lastName, email, phone } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Users can only update their own profile
      if (userId !== targetUserId) {
        return res.status(403).json({ error: 'You can only update your own profile' });
      }

      const result = await UserService.updateProfile(userId, { firstName, lastName, email, phone });

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Update profile error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Email already in use') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }
}
