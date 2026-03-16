import { Request, Response, NextFunction } from 'express';
import { InvitationService } from '../../services/invitation.service';
import { logger } from '../../utils/logger';

export class MemberInviteController {
  static async inviteMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, firstName, lastName, tenantId, roleId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!email || !firstName || !lastName || !tenantId || !roleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const result = await InvitationService.createInvitation({
        email,
        firstName,
        lastName,
        tenantId,
        roleId,
        invitedBy: userId,
      });

      if (!result.emailSent) {
        return res.status(502).json({
          error: result.warning || 'Credentials email could not be sent. Check SMTP configuration.',
        });
      }

      return res.status(201).json({
        userId: result.userId,
        email: result.email,
        firstName: result.firstName,
        lastName: result.lastName,
        tenantName: result.tenantName,
        roleName: result.roleName,
        message: 'Member invited successfully. Credentials sent by email.',
      });
    } catch (error: any) {
      logger.error('Invite member error:', error);

      if (error.message === 'Access denied' || error.message === 'Insufficient permissions to invite users') {
        return res.status(403).json({ error: error.message });
      }

      if (error.message === 'User is already a member of this tenant' || error.message === 'Invitation already sent to this email') {
        return res.status(409).json({ error: error.message });
      }

      if (error.message === 'Tenant not found' || error.message === 'Role not found' || error.message === 'Inviter not found') {
        return res.status(404).json({ error: error.message });
      }

      return next(error);
    }
  }
}
