import { TaxRate } from '../models/tax-rate.model';
import { UserTenant } from '../models/user-tenant.model';
import { Role } from '../models/role.model';
import { logger } from '../utils/logger';

export interface CreateTaxRateData {
  tenantId: string;
  name: string;
  rate: number;
  isDefault?: boolean;
}

export interface UpdateTaxRateData {
  name?: string;
  rate?: number;
  isDefault?: boolean;
}

export class TaxRateService {
  // US-16: Create tax rate
  static async createTaxRate(userId: string, data: CreateTaxRateData) {
    const { tenantId, name, rate, isDefault } = data;

    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_tenant) {
      throw new Error('Insufficient permissions to manage tax rates');
    }

    // If setting as default, unset other defaults
    if (isDefault) {
      await TaxRate.update(
        { isDefault: false },
        { where: { tenantId } }
      );
    }

    const taxRate = await TaxRate.create({
      tenantId,
      name,
      rate,
      isDefault: isDefault || false,
    });

    logger.info(`Tax rate created: ${name} (${rate}%) for tenant ${tenantId}`);

    return taxRate;
  }

  // US-16: Get all tax rates for a tenant
  static async getTaxRates(userId: string, tenantId: string) {
    // Check if user has access to tenant
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const taxRates = await TaxRate.findAll({
      where: { tenantId },
      order: [['isDefault', 'DESC'], ['name', 'ASC']],
    });

    return taxRates;
  }

  // US-16: Update tax rate
  static async updateTaxRate(userId: string, taxRateId: string, tenantId: string, data: UpdateTaxRateData) {
    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_tenant) {
      throw new Error('Insufficient permissions to manage tax rates');
    }

    const taxRate = await TaxRate.findOne({
      where: { id: taxRateId, tenantId },
    });

    if (!taxRate) {
      throw new Error('Tax rate not found');
    }

    // If setting as default, unset other defaults
    if (data.isDefault) {
      await TaxRate.update(
        { isDefault: false },
        { where: { tenantId } }
      );
    }

    await taxRate.update(data);

    logger.info(`Tax rate updated: ${taxRateId}`);

    return taxRate;
  }

  // US-16: Delete tax rate
  static async deleteTaxRate(userId: string, taxRateId: string, tenantId: string) {
    // Check if user has permission
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant) {
      throw new Error('Access denied');
    }

    const role = userTenant.role;
    if (!role || !role.permissions || !(role.permissions as any).manage_tenant) {
      throw new Error('Insufficient permissions to manage tax rates');
    }

    const taxRate = await TaxRate.findOne({
      where: { id: taxRateId, tenantId },
    });

    if (!taxRate) {
      throw new Error('Tax rate not found');
    }

    await taxRate.destroy();

    logger.info(`Tax rate deleted: ${taxRateId}`);

    return { message: 'Tax rate deleted successfully' };
  }
}
