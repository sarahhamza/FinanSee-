import { Request, Response, NextFunction } from 'express';
import { SupplierService } from '../services/supplier.service';
import { ImportService } from '../services/import.service';
import { logger } from '../utils/logger';

export class SupplierController {
  /**
   * Create a new supplier
   * POST /api/suppliers
   */
  static async createSupplier(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const {
        name,
        email,
        phone,
        address,
        city,
        postalCode,
        country,
        siret,
        category,
        paymentTermsDays,
        paymentMethods,
      } = req.body;

      if (!name || !category) {
        return res.status(400).json({
          error: 'Missing required fields: name, category',
        });
      }

      const supplier = await SupplierService.createSupplier({
        tenantId,
        name,
        email,
        phone,
        address,
        city,
        postalCode,
        country,
        siret,
        category,
        paymentTermsDays: paymentTermsDays ? parseInt(paymentTermsDays, 10) : undefined,
        paymentMethods,
      });

      return res.status(201).json(supplier);
    } catch (error: any) {
      logger.error('Create supplier error:', error);
      return next(error);
    }
  }

  /**
   * Get all suppliers for current tenant
   * GET /api/suppliers
   */
  static async getTenantSuppliers(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { category, isActive } = req.query;
      const filters: any = {};

      if (category) filters.category = category;
      if (isActive !== undefined) filters.isActive = isActive === 'true';

      const suppliers = await SupplierService.getTenantSuppliers(tenantId, filters);

      return res.status(200).json(suppliers);
    } catch (error: any) {
      logger.error('Get suppliers error:', error);
      return next(error);
    }
  }

  /**
   * Get supplier by ID
   * GET /api/suppliers/:supplierId
   */
  static async getSupplierById(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplierId } = req.params;

      const supplier = await SupplierService.getSupplierById(supplierId);
      if (!supplier) {
        return res.status(404).json({ error: 'Supplier not found' });
      }

      return res.status(200).json(supplier);
    } catch (error: any) {
      logger.error('Get supplier error:', error);
      return next(error);
    }
  }

  /**
   * Update supplier
   * PATCH /api/suppliers/:supplierId
   */
  static async updateSupplier(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplierId } = req.params;
      const {
        name,
        email,
        phone,
        address,
        city,
        postalCode,
        country,
        siret,
        category,
        paymentTermsDays,
        paymentMethods,
        evaluationScore,
        isActive,
      } = req.body;

      const updateData: any = {};
      if (name) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone;
      if (address !== undefined) updateData.address = address;
      if (city !== undefined) updateData.city = city;
      if (postalCode !== undefined) updateData.postalCode = postalCode;
      if (country !== undefined) updateData.country = country;
      if (siret !== undefined) updateData.siret = siret;
      if (category) updateData.category = category;
      if (paymentTermsDays !== undefined) updateData.paymentTermsDays = parseInt(paymentTermsDays, 10);
      if (paymentMethods !== undefined) updateData.paymentMethods = paymentMethods;
      if (evaluationScore !== undefined) updateData.evaluationScore = parseFloat(evaluationScore);
      if (isActive !== undefined) updateData.isActive = isActive;

      const supplier = await SupplierService.updateSupplier(supplierId, updateData);

      return res.status(200).json(supplier);
    } catch (error: any) {
      logger.error('Update supplier error:', error);
      if (error.message === 'Supplier not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Deactivate supplier
   * PATCH /api/suppliers/:supplierId/deactivate
   */
  static async deactivateSupplier(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplierId } = req.params;

      const supplier = await SupplierService.deactivateSupplier(supplierId);

      return res.status(200).json({ message: 'Supplier deactivated', supplier });
    } catch (error: any) {
      logger.error('Deactivate supplier error:', error);
      if (error.message === 'Supplier not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Update supplier evaluation score
   * PATCH /api/suppliers/:supplierId/evaluation
   */
  static async updateEvaluationScore(req: Request, res: Response, _next: NextFunction) {
    try {
      const { supplierId } = req.params;
      const { score } = req.body;

      if (score === undefined) {
        return res.status(400).json({ error: 'Missing required field: score' });
      }

      const supplier = await SupplierService.updateEvaluationScore(supplierId, parseFloat(score));

      return res.status(200).json({ message: 'Evaluation score updated', supplier });
    } catch (error: any) {
      logger.error('Update evaluation score error:', error);
      if (error.message === 'Supplier not found') {
        return res.status(404).json({ error: error.message });
      }
      return res.status(400).json({ error: error.message });
    }
  }

  /**
   * Get suppliers by category
   * GET /api/suppliers/category/:category
   */
  static async getSuppliersByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { category } = req.params;

      const suppliers = await SupplierService.getSuppliersByCategory(tenantId, category);

      return res.status(200).json(suppliers);
    } catch (error: any) {
      logger.error('Get suppliers by category error:', error);
      return next(error);
    }
  }

  /**
   * Delete supplier permanently
   * DELETE /api/suppliers/:supplierId
   */
  static async deleteSupplier(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplierId } = req.params;

      await SupplierService.deleteSupplier(supplierId);

      return res.status(200).json({ message: 'Supplier deleted successfully' });
    } catch (error: any) {
      logger.error('Delete supplier error:', error);
      if (error.message === 'Supplier not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Import suppliers from CSV/TSV file
   * POST /api/suppliers/import
   */
  static async importSuppliers(req: Request, res: Response, next: NextFunction) {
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
      const { valid, errors } = ImportService.validateSupplierData(parsedData);

      if (errors.length > 0) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors,
          validCount: valid.length,
          totalCount: parsedData.length,
        });
      }

      if (valid.length === 0) {
        return res.status(400).json({ error: 'No valid suppliers to import' });
      }

      // Create suppliers
      const imported = await Promise.all(
        valid.map((supplier) =>
          SupplierService.createSupplier({
            tenantId,
            ...supplier,
          })
        )
      );

      logger.info(`Imported ${imported.length} suppliers for tenant ${tenantId}`);

      return res.status(201).json({
        message: `Successfully imported ${imported.length} suppliers`,
        count: imported.length,
        suppliers: imported,
      });
    } catch (error: any) {
      logger.error('Import suppliers error:', error);
      return next(error);
    }
  }
}
