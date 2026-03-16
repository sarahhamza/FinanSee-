import { User } from '../models/user.model';
import { UserTenant } from '../models/user-tenant.model';
import { Tenant } from '../models/tenant.model';
import { Role } from '../models/role.model';
import { Invitation } from '../models/invitation.model';
import { randomBytes } from 'crypto';
import { generateInvitationToken } from '../utils/jwt';
import { EmailService } from './email.service';
import { logger } from '../utils/logger';

export interface CreateInvitationData {
  email: string;
  firstName?: string;
  lastName?: string;
  tenantId: string;
  roleId: string;
  invitedBy: string;
}


export class InvitationService {
  private static generateTemporaryPassword(): string {
    return `${randomBytes(9).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)}A!`;
  }

  private static buildInvitedUserName(email: string, firstName?: string, lastName?: string): { firstName: string; lastName: string } {
    if (firstName?.trim() && lastName?.trim()) {
      return {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
    }

    const localPart = email.split('@')[0] || 'member';
    const parts = localPart
      .split(/[._-]+/)
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase());

    return {
      firstName: parts[0] || 'Membre',
      lastName: parts.slice(1).join(' ') || 'Invite',
    };
  }

  // US-006: Invite member to tenant
  static async createInvitation(data: CreateInvitationData) {
    const { email, firstName, lastName, tenantId, roleId, invitedBy } = data;

    // Check if inviter has permission
    const inviterTenant = await UserTenant.findOne({
      where: { userId: invitedBy, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!inviterTenant) {
      throw new Error('Access denied');
    }

    const inviterRole = inviterTenant.role;
    if (!inviterRole || !inviterRole.permissions || !(inviterRole.permissions as any).manage_users) {
      throw new Error('Insufficient permissions to invite users');
    }

    // Check if user is already in tenant
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      const existingMember = await UserTenant.findOne({
        where: { userId: existingUser.id, tenantId },
      });
      if (existingMember) {
        throw new Error('User is already a member of this tenant');
      }
    }

    // Check if there's already a pending invitation
    const existingInvitation = await Invitation.findOne({
      where: { email, tenantId, status: 'pending' },
    });
    if (existingInvitation) {
      throw new Error('Invitation already sent to this email');
    }

    // Get tenant and role details
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    const role = await Role.findByPk(roleId);
    if (!role) {
      throw new Error('Role not found');
    }

    const inviter = await User.findByPk(invitedBy);
    if (!inviter) {
      throw new Error('Inviter not found');
    }

    // Generate invitation token
    const token = generateInvitationToken(email, tenantId, roleId);

    // Create invitation
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    let temporaryPassword: string | undefined;
    let invitedUser = existingUser;
    let accountCreated = false;

    if (!invitedUser) {
      const derivedName = this.buildInvitedUserName(email, firstName, lastName);
      temporaryPassword = this.generateTemporaryPassword();
      const passwordHash = await User.hashPassword(temporaryPassword);

      invitedUser = await User.create({
        email,
        passwordHash,
        firstName: derivedName.firstName,
        lastName: derivedName.lastName,
        emailVerified: true,
      });
      accountCreated = true;
    }

    await UserTenant.create({
      userId: invitedUser.id,
      tenantId,
      roleId,
    });

    const invitation = await Invitation.create({
      email,
      tenantId,
      roleId,
      token,
      invitedBy,
      expiresAt,
      status: 'accepted',
    });

    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/login`;
    let emailSent = true;
    let warning: string | undefined;

    // Keep invite provisioning resilient to SMTP issues.
    try {
      await EmailService.sendMemberCredentialsEmail({
        email,
        firstName: invitedUser.firstName,
        tenantName: tenant.name,
        roleName: role.name,
        inviterName: `${inviter.firstName} ${inviter.lastName}`,
        temporaryPassword,
      });
      logger.info(`Member access email sent to ${email} for tenant ${tenantId}`);
    } catch (error) {
      emailSent = false;
      warning = temporaryPassword
        ? 'Compte cree et rattache a l entreprise, mais l email avec les identifiants n a pas pu etre envoye. Utilisez le flux de mot de passe oublie ou corrigez la configuration SMTP.'
        : 'Acces ajoute a l utilisateur existant, mais l email de notification n a pas pu etre envoye. Corrigez la configuration SMTP.';
      logger.warn(`Member access provisioned for ${email}, but email delivery failed`, {
        tenantId,
        invitationId: invitation.id,
      });
    }

    return {
      invitationId: invitation.id,
      email: invitation.email,
      tenantName: tenant.name,
      roleName: role.name,
      expiresAt: invitation.expiresAt,
      emailSent,
      warning,
      invitationUrl: loginUrl,
      accountCreated,
      loginUrl,
      userId: invitedUser.id,
      firstName: invitedUser.firstName,
      lastName: invitedUser.lastName,
      message: emailSent
        ? 'Member invited successfully. Credentials sent by email.'
        : 'Member invited, but email delivery failed.',
    };
  }

  // US-008: Accept invitation
  static async acceptInvitation(token: string, userId?: string) {
    try {
      const payload: any = require('jsonwebtoken').verify(
        token,
        process.env.JWT_SECRET || 'sarah123'
      );

      if (payload.type !== 'invitation') {
        throw new Error('Invalid token type');
      }

      const { email, tenantId, roleId } = payload;

      // Find invitation
      const invitation = await Invitation.findOne({
        where: { email, tenantId, token, status: 'pending' },
      });

      if (!invitation) {
        throw new Error('Invitation not found or already used');
      }

      // Check if expired
      if (new Date() > invitation.expiresAt) {
        invitation.status = 'cancelled';
        await invitation.save();
        throw new Error('Invitation has expired');
      }

      // Get or create user
      let user = await User.findOne({ where: { email } });
      if (!user && userId) {
        user = await User.findByPk(userId);
        if (!user || user.email !== email) {
          throw new Error('User mismatch');
        }
      }

      if (!user) {
        throw new Error('User must register first');
      }

      // Add user to tenant
      await UserTenant.create({
        userId: user.id,
        tenantId,
        roleId,
      });

      // Update invitation status
      invitation.status = 'accepted';
      await invitation.save();

      logger.info(`Invitation accepted: ${email} joined tenant ${tenantId}`);

      const tenant = await Tenant.findByPk(tenantId);
      const role = await Role.findByPk(roleId);

      return {
        message: 'Invitation accepted successfully',
        tenantId,
        tenantName: tenant?.name,
        roleName: role?.name,
      };
    } catch (error) {
      logger.error('Accept invitation error:', error);
      throw new Error('Invalid or expired invitation token');
    }
  }

  // US-008: Reject invitation
  static async rejectInvitation(token: string) {
    try {
      const payload: any = require('jsonwebtoken').verify(
        token,
        process.env.JWT_SECRET || 'sarah123'
      );

      if (payload.type !== 'invitation') {
        throw new Error('Invalid token type');
      }

      const { email, tenantId } = payload;

      const invitation = await Invitation.findOne({
        where: { email, tenantId, token, status: 'pending' },
      });

      if (!invitation) {
        throw new Error('Invitation not found or already used');
      }

      invitation.status = 'rejected';
      await invitation.save();

      logger.info(`Invitation rejected: ${email} for tenant ${tenantId}`);

      return { message: 'Invitation rejected' };
    } catch (error) {
      logger.error('Reject invitation error:', error);
      throw new Error('Invalid or expired invitation token');
    }
  }

  static async getInvitationDetails(token: string) {
    try {
      const payload: any = require('jsonwebtoken').verify(
        token,
        process.env.JWT_SECRET || 'sarah123'
      );

    
      if (payload.type !== 'invitation') {
        throw new Error('Invalid token type');
      }

      const { email, tenantId } = payload;

      const invitation = await Invitation.findOne({
        where: { email, tenantId, token, status: 'pending' },
        include: [
          { model: Tenant, as: 'tenant' },
          { model: Role, as: 'role' },
          { model: User, as: 'inviter' },
        ],
      });

      if (!invitation) {
        throw new Error('Invitation not found or already used');
      }

      if (new Date() > invitation.expiresAt) {
        throw new Error('Invitation has expired');
      }

      return {
        email: invitation.email,
        tenantName: invitation.tenant?.name,
        roleName: invitation.role?.name,
        inviterName: invitation.inviter ? `${invitation.inviter.firstName} ${invitation.inviter.lastName}` : '',
        expiresAt: invitation.expiresAt,
      };
    } catch (error) {
      logger.error('Get invitation details error:', error);
      throw new Error('Invalid or expired invitation token');
    }
  }

  static async getTenantInvitations(tenantId: string, userId: string) {
    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_users) {
      throw new Error('Insufficient permissions');
    }

    const invitations = await Invitation.findAll({
      where: { tenantId },
      include: [
        { model: Role, as: 'role' },
        { model: User, as: 'inviter' },
      ],
      order: [['created_at', 'DESC']],
    });

    return invitations.map(inv => ({
      id: inv.id,
      email: inv.email,
      roleName: inv.role?.name,
      inviterName: inv.inviter ? `${inv.inviter.firstName} ${inv.inviter.lastName}` : '',
      status: inv.status,
      createdAt: inv.createdAt,
      expiresAt: inv.expiresAt,
    }));
  }

  static async cancelInvitation(invitationId: string, userId: string) {
    const invitation = await Invitation.findByPk(invitationId);
    if (!invitation) {
      throw new Error('Invitation not found');
    }

    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId: invitation.tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_users) {
      throw new Error('Insufficient permissions');
    }

    invitation.status = 'cancelled';
    await invitation.save();

    logger.info(`Invitation cancelled: ${invitationId}`);

    return { message: 'Invitation cancelled' };
  }
}
