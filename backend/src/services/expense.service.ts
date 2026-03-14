import { Op } from 'sequelize';
import { Expense, ExpenseStatus } from '../models/expense.model';
import { ExpenseCategory } from '../models/expense-category.model';
import { sequelize } from '../config/database';
import { TenantAccessService } from './tenant-access.service';

export class ExpenseService {
  static async getAll(
    userId: string,
    tenantId: string,
    filters?: {
      categoryId?: string;
      status?: ExpenseStatus;
      from?: string;
      to?: string;
      page?: number;
      limit?: number;
    }
  ) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'view_financial', 'view_reports', 'view_all']);
    const { categoryId, status, from, to, page = 1, limit = 20 } = filters || {};
    const offset = (page - 1) * limit;
    const where: any = { tenantId };
    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;
    if (from || to) {
      where.date = {};
      if (from) where.date[Op.gte] = new Date(from);
      if (to) where.date[Op.lte] = new Date(to);
    }

    const { count, rows } = await Expense.findAndCountAll({
      where,
      include: [{ model: ExpenseCategory, as: 'category', attributes: ['id', 'name', 'color', 'icon'] }],
      limit,
      offset,
      order: [['date', 'DESC']],
    });

    return { expenses: rows, total: count, page, limit };
  }

  static async getById(userId: string, id: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'view_financial', 'view_reports', 'view_all']);
    const expense = await Expense.findOne({
      where: { id, tenantId },
      include: [{ model: ExpenseCategory, as: 'category' }],
    });
    if (!expense) throw new Error('Expense not found');
    return expense;
  }

  static async create(tenantId: string, userId: string, data: any) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'create_expenses', 'edit_all']);
    return Expense.create({
      ...data,
      tenantId,
      createdBy: userId,
      vatAmount: data.vatAmount || 0,
      totalAmount: data.totalAmount ?? data.amount,
    });
  }

  static async update(userId: string, id: string, tenantId: string, data: any) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'edit_financial', 'edit_all']);
    const expense = await Expense.findOne({ where: { id, tenantId } });
    if (!expense) throw new Error('Expense not found');
    return expense.update(data);
  }

  static async updateStatus(userId: string, id: string, tenantId: string, status: ExpenseStatus) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'edit_financial', 'edit_all']);
    const expense = await Expense.findOne({ where: { id, tenantId } });
    if (!expense) throw new Error('Expense not found');
    return expense.update({ status });
  }

  static async delete(userId: string, id: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'delete_all']);
    const expense = await Expense.findOne({ where: { id, tenantId } });
    if (!expense) throw new Error('Expense not found');
    await expense.destroy();
  }

  static async getStats(userId: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'view_financial', 'view_reports', 'view_all']);
    const [stats] = await sequelize.query(
      `SELECT
        COUNT(*) AS total,
        COALESCE(SUM(total_amount), 0) AS total_amount,
        COALESCE(SUM(total_amount) FILTER (WHERE status = 'validated'), 0) AS validated_amount,
        COALESCE(SUM(total_amount) FILTER (WHERE status = 'pending'), 0) AS pending_amount,
        COALESCE(SUM(vat_amount), 0) AS total_vat
      FROM expenses
      WHERE tenant_id = :tenantId AND deleted_at IS NULL`,
      { replacements: { tenantId }, type: 'SELECT' as any }
    );
    return stats;
  }

  static async getByCategory(userId: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'view_financial', 'view_reports', 'view_all']);
    return sequelize.query(
      `SELECT ec.name, ec.color, COUNT(e.id)::int AS count, COALESCE(SUM(e.total_amount), 0) AS total
       FROM expenses e
       LEFT JOIN expense_categories ec ON e.category_id = ec.id
       WHERE e.tenant_id = :tenantId AND e.deleted_at IS NULL AND e.status = 'validated'
       GROUP BY ec.name, ec.color
       ORDER BY total DESC`,
      { replacements: { tenantId }, type: 'SELECT' as any }
    );
  }

  static async getCategories(userId: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'create_expenses', 'view_financial', 'view_reports', 'view_all']);
    return ExpenseCategory.findAll({
      where: { [Op.or]: [{ tenantId }, { isSystem: true }] },
      order: [
        ['isSystem', 'DESC'],
        ['name', 'ASC'],
      ],
    });
  }

  static async createCategory(userId: string, tenantId: string, data: { name: string; color?: string; icon?: string }) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_expenses', 'edit_all']);
    return ExpenseCategory.create({ ...data, tenantId, isSystem: false });
  }
}
