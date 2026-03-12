import { User } from '../models/user.model';
import { UserTenant } from '../models/user-tenant.model';
import { Tenant } from '../models/tenant.model';
import { Role } from '../models/role.model';
import { Invitation } from '../models/invitation.model';
import { generateInvitationToken } from '../utils/jwt';
import { EmailService } from './email.service';
import { logger } from '../utils/logger';
import bcrypt from 'bcrypt';

export interface CreateInvitationData {
  email: string;
  tenantId: string;
  roleId: string;
  invitedBy: string;
}

export interface InviteMemberDirectData {
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  roleId: string;
  invitedBy: string;
}


export class InvitationService {
  // US-006: Invite member to tenant
  static async createInvitation(data: CreateInvitationData) {
    const { email, tenantId, roleId, invitedBy } = data;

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

    const invitation = await Invitation.create({
      email,
      tenantId,
      roleId,
      token,
      invitedBy,
      expiresAt,
    });

    // Send invitation email
    await EmailService.sendInvitationEmail(
      email,
      token,
      `${inviter.firstName} ${inviter.lastName}`,
      tenant.name,
      role.name
    );

    logger.info(`Invitation sent to ${email} for tenant ${tenantId}`);

    return {
      invitationId: invitation.id,
      email: invitation.email,
      tenantName: tenant.name,
      roleName: role.name,
      expiresAt: invitation.expiresAt,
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

  /**
   * Get invitations for the current user by email
   */
  static async getMyInvitations(userId: string) {
    // Get user email
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Find all invitations sent to this email
    const invitations = await Invitation.findAll({
      where: { email: user.email },
      include: [
        { 
          model: Tenant, 
          as: 'tenant',
          attributes: ['id', 'name', 'slug', 'siret', 'logoUrl']
        },
        { 
          model: Role, 
          as: 'role',
          attributes: ['id', 'name', 'description']
        },
        {
          model: User,
          as: 'inviter',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
    });

    return invitations;
  }

  /**
   * Invite a member directly - creates account with password and adds to tenant
   * US-17: Direct invitation with account creation
   */
  static async inviteMemberDirect(data: InviteMemberDirectData) {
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

    // Check if user already exists
    let user = await User.findOne({ where: { email } });
    
    if (user) {
      // Check if already member of this tenant
      const existingMember = await UserTenant.findOne({
        where: { userId: user.id, tenantId },
      });
      if (existingMember) {
        throw new Error('User is already a member of this tenant');
      }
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

    // Generate random password (8 characters: letters + numbers)
    const generatePassword = () => {
      const length = 10;
      const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
      let password = '';
      for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
      }
      return password;
    };

    const temporaryPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    // Create user if doesn't exist
    if (!user) {
      user = await User.create({
        email,
        firstName,
        lastName,
        passwordHash: hashedPassword,
        emailVerified: true, // Auto-verify since invited by owner
      });
      logger.info(`User created via direct invitation: ${email}`);
    }

    // Add user to tenant
    await UserTenant.create({
      userId: user.id,
      tenantId,
      roleId,
    });

    // Send email with credentials
    await EmailService.sendMemberInvitationEmail({
      email,
      password: temporaryPassword,
      firstName: user.firstName,
      tenantName: tenant.name,
      roleName: role.name,
      inviterName: `${inviter.firstName} ${inviter.lastName}`,
    });

    logger.info(`Member invited directly: ${email} to tenant ${tenantId}`);

    return {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      tenantName: tenant.name,
      roleName: role.name,
      message: 'Member invited successfully. Credentials sent to email.',
    };
  }
}
