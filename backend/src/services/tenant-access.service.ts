import { Role } from '../models/role.model';
import { UserTenant } from '../models/user-tenant.model';

export class TenantAccessService {
  static async requireTenantAccess(userId: string, tenantId: string) {
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    return userTenant;
  }

  static async requirePermission(userId: string, tenantId: string, permissions: string[]) {
    const userTenant = await this.requireTenantAccess(userId, tenantId);
    const rolePermissions = (userTenant.role?.permissions || {}) as Record<string, boolean>;
    const hasPermission = permissions.some((permission) => rolePermissions[permission]);

    if (!hasPermission) {
      throw new Error('Insufficient permissions');
    }

    return userTenant;
  }
}
