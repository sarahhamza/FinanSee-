import { Request, Response, NextFunction } from 'express';
import { InvitationService } from '../services/invitation.service';
import { logger } from '../utils/logger';

export class InvitationController {
  // US-006: Create invitation
  static async createInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, tenantId, roleId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!email || !tenantId || !roleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const invitation = await InvitationService.createInvitation({
        email,
        tenantId,
        roleId,
        invitedBy: userId,
      });

      res.status(201).json(invitation);
    } catch (error: any) {
      logger.error('Create invitation error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to invite users') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'User is already a member of this tenant' || error.message === 'Invitation already sent to this email') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }

  // US-008: Get invitation details (public)
  static async getInvitationDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({ error: 'Missing token' });
      }

      const details = await InvitationService.getInvitationDetails(token);

      return res.status(200).json(details);
    } catch (error: any) {
      logger.error('Get invitation details error:', error);
      if (error.message === 'Invalid or expired invitation token') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }

  // US-008: Accept invitation
  static async acceptInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const userId = req.user?.userId;

      if (!token) {
        return res.status(400).json({ error: 'Missing token' });
      }

      const result = await InvitationService.acceptInvitation(token, userId);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Accept invitation error:', error);
      if (error.message === 'Invalid or expired invitation token') {
        return res.status(400).json({ error: error.message });
      }
      if (error.message === 'User must register first') {
        return res.status(401).json({ error: error.message });
      }
      return next(error);
    }
  }

  // US-008: Reject invitation
  static async rejectInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({ error: 'Missing token' });
      }

      const result = await InvitationService.rejectInvitation(token);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Reject invitation error:', error);
      if (error.message === 'Invalid or expired invitation token') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }

  // US-17: Invite member directly with account creation
  static async inviteMemberDirect(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, firstName, lastName, tenantId, roleId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!email || !firstName || !lastName || !tenantId || !roleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const result = await InvitationService.inviteMemberDirect({
        email,
        firstName,
        lastName,
        tenantId,
        roleId,
        invitedBy: userId,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Invite member direct error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to invite users') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'User is already a member of this tenant') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }

  // Get tenant invitations
  static async getTenantInvitations(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const invitations = await InvitationService.getTenantInvitations(tenantId, userId);

      res.status(200).json(invitations);
    } catch (error: any) {
      logger.error('Get tenant invitations error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  // Cancel invitation
  static async cancelInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const result = await InvitationService.cancelInvitation(id, userId);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Cancel invitation error:', error);
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Invitation not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  // Get invitations for current user
  static async getMyInvitations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const invitations = await InvitationService.getMyInvitations(userId);

      res.status(200).json(invitations);
    } catch (error: any) {
      logger.error('Get my invitations error:', error);
      if (error.message === 'User not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }
}
