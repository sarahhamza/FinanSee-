import { UserTenant } from '../models/user-tenant.model';
import { Role } from '../models/role.model';
import { User } from '../models/user.model';
import { logger } from '../utils/logger';

export class UserService {
  // US-007: Update user role
  static async updateUserRole(userId: string, targetUserId: string, tenantId: string, newRoleId: string) {
    // Check if requester has permission
    const requesterTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!requesterTenant) {
      throw new Error('Access denied');
    }

    const requesterRole = requesterTenant.role;
    if (!requesterRole || !requesterRole.permissions || !(requesterRole.permissions as any).manage_roles) {
      throw new Error('Insufficient permissions to manage roles');
    }

    // Check if target user exists in tenant
    const targetUserTenant = await UserTenant.findOne({
      where: { userId: targetUserId, tenantId },
    });

    if (!targetUserTenant) {
      throw new Error('User not found in this tenant');
    }

    // Check if new role exists
    const newRole = await Role.findByPk(newRoleId);
    if (!newRole) {
      throw new Error('Role not found');
    }

    // Update role
    targetUserTenant.roleId = newRoleId;
    await targetUserTenant.save();

    logger.info(`User role updated: ${targetUserId} to ${newRole.name} in tenant ${tenantId}`);

    return {
      message: 'Role updated successfully',
      userId: targetUserId,
      newRoleName: newRole.name,
    };
  }

  static async getTenantUsers(tenantId: string, userId: string) {
    // Check if user has access to tenant
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const tenantUsers = await UserTenant.findAll({
      where: { tenantId },
      include: [
        { model: User, as: 'user' },
        { model: Role, as: 'role' },
      ],
    });

    return tenantUsers
      .filter(tu => tu.user && tu.role)
      .map(tu => ({
        userId: tu.user!.id,
        email: tu.user!.email,
        firstName: tu.user!.firstName,
        lastName: tu.user!.lastName,
        roleId: tu.role!.id,
        roleName: tu.role!.name,
        joinedAt: tu.createdAt,
      }));
  }

  static async getRoles() {
    const roles = await Role.findAll();
    return roles.map(role => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
    }));
  }

  static async createDefaultRoles() {
    const defaultRoles = [
      {
        name: 'Platform Admin',
        description: 'Administrateur technique de la plateforme',
        permissions: {
          platform_admin: true,
          manage_all_tenants: true,
          view_all: true,
        },
      },
      {
        name: 'Business Owner',
        description: 'Propriétaire de l\'entreprise avec tous les droits',
        permissions: {
          manage_tenant: true,
          manage_users: true,
          manage_roles: true,
          view_all: true,
          edit_all: true,
          delete_all: true,
        },
      },
      {
        name: 'Business Admin',
        description: 'Administrateur de l\'entreprise',
        permissions: {
          manage_users: true,
          manage_roles: true,
          view_all: true,
          edit_all: true,
        },
      },
      {
        name: 'Accountant',
        description: 'Comptable avec accès aux finances',
        permissions: {
          view_finances: true,
          edit_finances: true,
          view_reports: true,
        },
      },
      {
        name: 'Team Member',
        description: 'Membre de l\'équipe avec accès limité',
        permissions: {
          view_own: true,
          edit_own: true,
        },
      },
    ];

    for (const roleData of defaultRoles) {
      const existing = await Role.findOne({ where: { name: roleData.name } });
      if (!existing) {
        await Role.create(roleData);
        logger.info(`Default role created: ${roleData.name}`);
      }
    }
  }

  // US-21: Remove user from tenant
  static async removeUserFromTenant(userId: string, targetUserId: string, tenantId: string) {
    // Check if requester has permission
    const requesterTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!requesterTenant) {
      throw new Error('Access denied');
    }

    const requesterRole = requesterTenant.role;
    if (!requesterRole || !requesterRole.permissions || !(requesterRole.permissions as any).manage_users) {
      throw new Error('Insufficient permissions to remove users');
    }

    // Don't allow owners to be removed (except by themselves)
    if (userId !== targetUserId) {
      const targetUserTenant = await UserTenant.findOne({
        where: { userId: targetUserId, tenantId },
        include: [{ model: Role, as: 'role' }],
      });

      if (targetUserTenant && targetUserTenant.role && targetUserTenant.role.name === 'Business Owner') {
        throw new Error('Business Owner cannot be removed from the tenant');
      }
    }

    // Check if target user exists in tenant
    const targetUserTenant = await UserTenant.findOne({
      where: { userId: targetUserId, tenantId },
    });

    if (!targetUserTenant) {
      throw new Error('User not found in this tenant');
    }

    await targetUserTenant.destroy();

    logger.info(`User removed from tenant: ${targetUserId} from ${tenantId}`);

    return {
      message: 'User removed successfully',
      userId: targetUserId,
      tenantId,
    };
  }

  // Update user profile
  static async updateProfile(userId: string, data: { firstName?: string; lastName?: string; email?: string; phone?: string }) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Check if email is being changed and if it's already in use
    if (data.email && data.email !== user.email) {
      const existingUser = await User.findOne({ where: { email: data.email } });
      if (existingUser) {
        throw new Error('Email already in use');
      }
    }

    // Update user fields
    if (data.firstName !== undefined) user.firstName = data.firstName;
    if (data.lastName !== undefined) user.lastName = data.lastName;
    if (data.email !== undefined) user.email = data.email;

    await user.save();

    logger.info(`User profile updated: ${user.email}`);

    return {
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }
}

