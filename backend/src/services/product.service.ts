import { Product } from '../models/product.model';
import { Tenant } from '../models/tenant.model';
import { logger } from '../utils/logger';

export interface CreateProductData {
  tenantId: string;
  name: string;
  description?: string;
  sku?: string;
  category: string;
  priceHT: number;
  priceTTC?: number;
  vatRate: number;
  margin?: number;
  quantity?: number;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  sku?: string;
  category?: string;
  priceHT?: number;
  priceTTC?: number;
  vatRate?: number;
  margin?: number;
  quantity?: number;
  isActive?: boolean;
}

export class ProductService {
  /**
   * Create a new product
   */
  static async createProduct(data: CreateProductData): Promise<Product> {
    try {
      const tenant = await Tenant.findByPk(data.tenantId);
      if (!tenant) {
        throw new Error('Tenant not found');
      }

      const product = await Product.create({
        tenantId: data.tenantId,
        name: data.name,
        description: data.description,
        sku: data.sku,
        category: data.category,
        priceHT: data.priceHT,
        priceTTC: data.priceTTC || data.priceHT * (1 + data.vatRate / 100),
        vatRate: data.vatRate,
        margin: data.margin,
        quantity: data.quantity,
      });

      logger.info(`Product created: ${product.id} - ${product.name}`);
      return product;
    } catch (error: any) {
      logger.error(`Error creating product: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get all products for a tenant
   */
  static async getTenantProducts(tenantId: string, filters?: { category?: string; isActive?: boolean }): Promise<Product[]> {
    try {
      const where: any = { tenantId };
      
      if (filters?.category) {
        where.category = filters.category;
      }
      
      if (filters?.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      const products = await Product.findAll({
        where,
        order: [['created_at', 'DESC']],
      });

      return products;
    } catch (error: any) {
      logger.error(`Error fetching products: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get product by ID
   */
  static async getProductById(productId: string): Promise<Product | null> {
    try {
      const product = await Product.findByPk(productId);
      return product;
    } catch (error: any) {
      logger.error(`Error fetching product: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Update product
   */
  static async updateProduct(productId: string, data: UpdateProductData): Promise<Product> {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Calculate priceTTC if priceHT or vatRate changed
      if (data.priceHT || data.vatRate) {
        const priceHT = data.priceHT || product.priceHT;
        const vatRate = data.vatRate || product.vatRate;
        data.priceTTC = priceHT * (1 + vatRate / 100);
      }

      await product.update(data);
      logger.info(`Product updated: ${product.id}`);
      return product;
    } catch (error: any) {
      logger.error(`Error updating product: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Deactivate product
   */
  static async deactivateProduct(productId: string): Promise<Product> {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      await product.update({ isActive: false });
      logger.info(`Product deactivated: ${product.id}`);
      return product;
    } catch (error: any) {
      logger.error(`Error deactivating product: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Get products by category
   */
  static async getProductsByCategory(tenantId: string, category: string): Promise<Product[]> {
    try {
      const products = await Product.findAll({
        where: { tenantId, category, isActive: true },
        order: [['name', 'ASC']],
      });

      return products;
    } catch (error: any) {
      logger.error(`Error fetching products by category: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Delete product (permanent hard delete)
   */
  static async deleteProduct(productId: string): Promise<void> {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      await product.destroy({ force: true });
      logger.info(`Product permanently deleted: ${productId}`);
    } catch (error: any) {
      logger.error(`Error deleting product: ${error.message}`, error);
      throw error;
    }
  }
}
