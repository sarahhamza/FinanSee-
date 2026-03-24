import { Supplier } from '../models/supplier.model';
import { Tenant } from '../models/tenant.model';
import { logger } from '../utils/logger';

export interface CreateSupplierData {
  tenantId: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  siret?: string;
  category: string;
  paymentTermsDays?: number;
  paymentMethods?: string;
}

export interface UpdateSupplierData {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  siret?: string;
  category?: string;
  paymentTermsDays?: number;
  paymentMethods?: string;
  evaluationScore?: number;
  isActive?: boolean;
}

export class SupplierService {
  /**
   * Create a new supplier
   */
  static async createSupplier(data: CreateSupplierData): Promise<Supplier> {
    try {
      const tenant = await Tenant.findByPk(data.tenantId);
      if (!tenant) {
        throw new Error('Tenant not found');
      }

      const supplier = await Supplier.create({
        tenantId: data.tenantId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: data.city,
        postalCode: data.postalCode,
        country: data.country,
        siret: data.siret,
        category: data.category,
        paymentTermsDays: data.paymentTermsDays,
        paymentMethods: data.paymentMethods,
      });

      logger.info(`Supplier created: ${supplier.id} - ${supplier.name}`);
      return supplier;
    } catch (error: any) {
      logger.error(`Error creating supplier: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get all suppliers for a tenant
   */
  static async getTenantSuppliers(tenantId: string, filters?: { category?: string; isActive?: boolean }): Promise<Supplier[]> {
    try {
      const where: any = { tenantId };
      
      if (filters?.category) {
        where.category = filters.category;
      }
      
      if (filters?.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      const suppliers = await Supplier.findAll({
        where,
        order: [['created_at', 'DESC']],
      });

      return suppliers;
    } catch (error: any) {
      logger.error(`Error fetching suppliers: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get supplier by ID
   */
  static async getSupplierById(supplierId: string): Promise<Supplier | null> {
    try {
      const supplier = await Supplier.findByPk(supplierId);
      return supplier;
    } catch (error: any) {
      logger.error(`Error fetching supplier: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Update supplier
   */
  static async updateSupplier(supplierId: string, data: UpdateSupplierData): Promise<Supplier> {
    try {
      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        throw new Error('Supplier not found');
      }

      await supplier.update(data);
      logger.info(`Supplier updated: ${supplier.id}`);
      return supplier;
    } catch (error: any) {
      logger.error(`Error updating supplier: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Deactivate supplier
   */
  static async deactivateSupplier(supplierId: string): Promise<Supplier> {
    try {
      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        throw new Error('Supplier not found');
      }

      await supplier.update({ isActive: false });
      logger.info(`Supplier deactivated: ${supplier.id}`);
      return supplier;
    } catch (error: any) {
      logger.error(`Error deactivating supplier: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Update supplier evaluation score
   */
  static async updateEvaluationScore(supplierId: string, score: number): Promise<Supplier> {
    try {
      if (score < 0 || score > 100) {
        throw new Error('Evaluation score must be between 0 and 100');
      }

      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        throw new Error('Supplier not found');
      }

      await supplier.update({ evaluationScore: score });
      logger.info(`Supplier evaluation score updated: ${supplier.id} - Score: ${score}`);
      return supplier;
    } catch (error: any) {
      logger.error(`Error updating evaluation score: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get suppliers by category
   */
  static async getSuppliersByCategory(tenantId: string, category: string): Promise<Supplier[]> {
    try {
      const suppliers = await Supplier.findAll({
        where: { tenantId, category, isActive: true },
        order: [['name', 'ASC']],
      });

      return suppliers;
    } catch (error: any) {
      logger.error(`Error fetching suppliers by category: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Delete supplier (permanent hard delete)
   */
  static async deleteSupplier(supplierId: string): Promise<void> {
    try {
      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        throw new Error('Supplier not found');
      }

      await supplier.destroy({ force: true });
      logger.info(`Supplier permanently deleted: ${supplierId}`);
    } catch (error: any) {
      logger.error(`Error deleting supplier: ${error.message}`, error);
      throw error;
    }
  }
}
