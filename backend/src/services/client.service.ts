import { Op } from 'sequelize';
import { Client } from '../models/client.model';
import { Invoice } from '../models/invoice.model';
import { sequelize } from '../config/database';
import { TenantAccessService } from './tenant-access.service';

export class ClientService {
  static async getAll(
    userId: string,
    tenantId: string,
    filters?: { search?: string; isActive?: boolean; page?: number; limit?: number }
  ) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'view_clients', 'view_all']);
    const { search, isActive, page = 1, limit = 20 } = filters || {};
    const offset = (page - 1) * limit;

    const where: any = { tenantId };
    if (isActive !== undefined) where.isActive = isActive;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { contactName: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Client.findAndCountAll({
      where,
      limit,
      offset,
      order: [['name', 'ASC']],
    });

    return { clients: rows, total: count, page, limit };
  }

  static async getById(userId: string, id: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'view_clients', 'view_all']);
    const client = await Client.findOne({ where: { id, tenantId } });
    if (!client) throw new Error('Client not found');
    return client;
  }

  static async create(userId: string, tenantId: string, data: any) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'manage_tenant', 'edit_all']);
    return Client.create({ ...data, tenantId });
  }

  static async update(userId: string, id: string, tenantId: string, data: any) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'manage_tenant', 'edit_all']);
    const client = await Client.findOne({ where: { id, tenantId } });
    if (!client) throw new Error('Client not found');
    return client.update(data);
  }

  static async delete(userId: string, id: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'manage_tenant', 'delete_all']);
    const client = await Client.findOne({ where: { id, tenantId } });
    if (!client) throw new Error('Client not found');
    const invoiceCount = await Invoice.count({ where: { clientId: id } });
    if (invoiceCount > 0) {
      throw new Error('Cannot delete client with existing invoices. Archive it instead.');
    }
    await client.destroy();
  }

  static async getStats(userId: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_clients', 'view_clients', 'view_reports', 'view_all']);
    const total = await Client.count({ where: { tenantId } });
    const active = await Client.count({ where: { tenantId, isActive: true } });
    const [result] = await sequelize.query(
      `SELECT COALESCE(SUM(total_invoiced), 0) AS total_revenue,
              COALESCE(SUM(total_paid), 0) AS total_collected
       FROM clients WHERE tenant_id = :tenantId AND deleted_at IS NULL`,
      { replacements: { tenantId }, type: 'SELECT' as any }
    );
    return {
      total,
      active,
      totalRevenue: Number((result as any)?.total_revenue || 0),
      totalCollected: Number((result as any)?.total_collected || 0),
    };
  }
}
