import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { ImportService } from '../services/import.service';
import { logger } from '../utils/logger';

export class ProductController {
  /**
   * Create a new product
   * POST /api/products
   */
  static async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { name, description, sku, category, priceHT, priceTTC, vatRate, margin, quantity } = req.body;

      if (!name || !category || !priceHT || vatRate === undefined) {
        return res.status(400).json({
          error: 'Missing required fields: name, category, priceHT, vatRate',
        });
      }

      const product = await ProductService.createProduct({
        tenantId,
        name,
        description,
        sku,
        category,
        priceHT: parseFloat(priceHT),
        priceTTC: priceTTC ? parseFloat(priceTTC) : undefined,
        vatRate: parseFloat(vatRate),
        margin: margin ? parseFloat(margin) : undefined,
        quantity: quantity ? parseInt(quantity, 10) : undefined,
      });

      return res.status(201).json(product);
    } catch (error: any) {
      logger.error('Create product error:', error);
      return next(error);
    }
  }

  /**
   * Get all products for current tenant
   * GET /api/products
   */
  static async getTenantProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { category, isActive } = req.query;
      const filters: any = {};

      if (category) filters.category = category;
      if (isActive !== undefined) filters.isActive = isActive === 'true';

      const products = await ProductService.getTenantProducts(tenantId, filters);

      return res.status(200).json(products);
    } catch (error: any) {
      logger.error('Get products error:', error);
      return next(error);
    }
  }

  /**
   * Get product by ID
   * GET /api/products/:productId
   */
  static async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;

      const product = await ProductService.getProductById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      return res.status(200).json(product);
    } catch (error: any) {
      logger.error('Get product error:', error);
      return next(error);
    }
  }

  /**
   * Update product
   * PATCH /api/products/:productId
   */
  static async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;
      const { name, description, sku, category, priceHT, priceTTC, vatRate, margin, quantity, isActive } = req.body;

      const updateData: any = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (sku !== undefined) updateData.sku = sku;
      if (category) updateData.category = category;
      if (priceHT) updateData.priceHT = parseFloat(priceHT);
      if (priceTTC) updateData.priceTTC = parseFloat(priceTTC);
      if (vatRate) updateData.vatRate = parseFloat(vatRate);
      if (margin !== undefined) updateData.margin = margin ? parseFloat(margin) : null;
      if (quantity !== undefined) updateData.quantity = quantity ? parseInt(quantity, 10) : null;
      if (isActive !== undefined) updateData.isActive = isActive;

      const product = await ProductService.updateProduct(productId, updateData);

      return res.status(200).json(product);
    } catch (error: any) {
      logger.error('Update product error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Deactivate product
   * PATCH /api/products/:productId/deactivate
   */
  static async deactivateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;

      const product = await ProductService.deactivateProduct(productId);

      return res.status(200).json({ message: 'Product deactivated', product });
    } catch (error: any) {
      logger.error('Deactivate product error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Get products by category
   * GET /api/products/category/:category
   */
  static async getProductsByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { category } = req.params;

      const products = await ProductService.getProductsByCategory(tenantId, category);

      return res.status(200).json(products);
    } catch (error: any) {
      logger.error('Get products by category error:', error);
      return next(error);
    }
  }

  /**
   * Delete product permanently
   * DELETE /api/products/:productId
   */
  static async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;

      await ProductService.deleteProduct(productId);

      return res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error: any) {
      logger.error('Delete product error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Import products from CSV/TSV file
   * POST /api/products/import
   */
  static async importProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!req.body || !req.body.data) {
        return res.status(400).json({ error: 'Missing file data' });
      }

      const fileContent = req.body.data;
      let parsedData: any[] = [];

      try {
        // Try TSV first (Excel export), then CSV
        if (fileContent.includes('\t')) {
          parsedData = ImportService.parseTSV(fileContent);
        } else {
          parsedData = ImportService.parseCSV(fileContent);
        }
      } catch (parseError: any) {
        return res.status(400).json({ error: `Failed to parse file: ${parseError.message}` });
      }

      // Normalize headers
      parsedData = ImportService.normalizeHeaders(parsedData);

      // Validate data
      const { valid, errors } = ImportService.validateProductData(parsedData);

      if (errors.length > 0) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors,
          validCount: valid.length,
          totalCount: parsedData.length,
        });
      }

      if (valid.length === 0) {
        return res.status(400).json({ error: 'No valid products to import' });
      }

      // Create products
      const imported = await Promise.all(
        valid.map((product) =>
          ProductService.createProduct({
            tenantId,
            ...product,
          })
        )
      );

      logger.info(`Imported ${imported.length} products for tenant ${tenantId}`);

      return res.status(201).json({
        message: `Successfully imported ${imported.length} products`,
        count: imported.length,
        products: imported,
      });
    } catch (error: any) {
      logger.error('Import products error:', error);
      return next(error);
    }
  }
}
