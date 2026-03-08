import { Tenant } from '../models/tenant.model';
import { UserTenant } from '../models/user-tenant.model';
import { Role } from '../models/role.model';
import { User } from '../models/user.model';
import { logger } from '../utils/logger';

export interface CreateTenantData {
  name: string;
  siret?: string;
  address?: string;
  phone?: string;
  email?: string;
  ownerId: string;
}

export interface UpdateTenantData {
  name?: string;
  siret?: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  defaultVatRate?: number;
  currency?: string;
  invoicePrefix?: string;
  invoiceNextNumber?: number;
  invoiceFooter?: string;
  paymentTermsDays?: number;
  bankName?: string;
  bankIban?: string;
  bankBic?: string;
}

export class TenantService {
  // US-004: Create tenant (Platform Admin only)
  static async createTenant(data: CreateTenantData) {
    const { name, siret, address, phone, email, ownerId } = data;

    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-') + `-${Date.now()}`;

    const tenant = await Tenant.create({
      name,
      slug,
      siret,
      address,
      phone,
      email,
    });

    // Get or create Business Owner role
    let ownerRole = await Role.findOne({ where: { name: 'Business Owner' } });
    if (!ownerRole) {
      ownerRole = await Role.create({
        name: 'Business Owner',
        description: 'Propriétaire de l\'entreprise avec tous les droits',
        permissions: {
          manage_tenant: true,
          manage_users: true,
          manage_roles: true,
          view_all: true,
          edit_all: true,
        },
      });
    }

    // Link owner to tenant
    await UserTenant.create({
      userId: ownerId,
      tenantId: tenant.id,
      roleId: ownerRole.id,
    });

    logger.info(`Tenant created: ${name} (${tenant.id})`);

    return tenant;
  }

  // US-005: Update tenant configuration
  static async updateTenant(tenantId: string, userId: string, data: UpdateTenantData) {
    // Check if user has permission to update tenant
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_tenant) {
      throw new Error('Insufficient permissions');
    }

    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    await tenant.update(data);

    logger.info(`Tenant updated: ${tenantId}`);

    return tenant;
  }

  static async getTenant(tenantId: string, userId: string) {
    // Check if user has access to tenant
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    return tenant;
  }

  static async getUserTenants(userId: string) {
    const userTenants = await UserTenant.findAll({
      where: { userId },
      include: [
        { model: Tenant, as: 'tenant' },
        { model: Role, as: 'role' },
      ],
    });

    return userTenants
      .filter(ut => ut.tenant && ut.role)
      .map(ut => ({
        tenantId: ut.tenant!.id,
        tenantName: ut.tenant!.name,
        tenantSlug: ut.tenant!.slug,
        roleId: ut.role!.id,
        roleName: ut.role!.name,
        permissions: ut.role!.permissions,
      }));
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
}
