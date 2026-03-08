import { CustomRole } from '../models/custom-role.model';
import { UserTenant } from '../models/user-tenant.model';
import { Role } from '../models/role.model';
import { logger } from '../utils/logger';

export interface CreateCustomRoleData {
  tenantId: string;
  name: string;
  description?: string;
  permissions: object;
}

export interface UpdateCustomRoleData {
  name?: string;
  description?: string;
  permissions?: object;
}

export class CustomRoleService {
  // US-22: Create custom role for a tenant
  static async createCustomRole(userId: string, data: CreateCustomRoleData) {
    const { tenantId, name, description, permissions } = data;

    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_roles) {
      throw new Error('Insufficient permissions to create custom roles');
    }

    // Check if role name already exists for this tenant
    const existing = await CustomRole.findOne({
      where: { tenantId, name },
    });

    if (existing) {
      throw new Error('A custom role with this name already exists');
    }

    const customRole = await CustomRole.create({
      tenantId,
      name,
      description,
      permissions,
    });

    logger.info(`Custom role created: ${name} for tenant ${tenantId}`);

    return customRole;
  }

  // US-22: Get all custom roles for a tenant
  static async getCustomRoles(userId: string, tenantId: string) {
    // Check if user has access to tenant
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const customRoles = await CustomRole.findAll({
      where: { tenantId },
      order: [['name', 'ASC']],
    });

    return customRoles;
  }

  // US-22: Update custom role
  static async updateCustomRole(userId: string, customRoleId: string, tenantId: string, data: UpdateCustomRoleData) {
    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_roles) {
      throw new Error('Insufficient permissions to manage custom roles');
    }

    const customRole = await CustomRole.findOne({
      where: { id: customRoleId, tenantId },
    });

    if (!customRole) {
      throw new Error('Custom role not found');
    }

    // If changing name, check for duplicates
    if (data.name && data.name !== customRole.name) {
      const existing = await CustomRole.findOne({
        where: { tenantId, name: data.name },
      });

      if (existing) {
        throw new Error('A custom role with this name already exists');
      }
    }

    await customRole.update(data);

    logger.info(`Custom role updated: ${customRoleId}`);

    return customRole;
  }

  // US-22: Delete custom role
  static async deleteCustomRole(userId: string, customRoleId: string, tenantId: string) {
    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_roles) {
      throw new Error('Insufficient permissions to delete custom roles');
    }

    const customRole = await CustomRole.findOne({
      where: { id: customRoleId, tenantId },
    });

    if (!customRole) {
      throw new Error('Custom role not found');
    }

    // Check if any users are using this custom role
    const usersWithRole = await UserTenant.count({
      where: { customRoleId },
    });

    if (usersWithRole > 0) {
      throw new Error(`Cannot delete custom role: ${usersWithRole} user(s) are assigned to this role`);
    }

    await customRole.destroy();

    logger.info(`Custom role deleted: ${customRoleId}`);

    return { message: 'Custom role deleted successfully' };
  }
}
