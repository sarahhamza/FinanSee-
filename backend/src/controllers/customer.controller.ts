import { Request, Response } from 'express';
import { CustomerService } from '../services/customer.service';
import { ImportService } from '../services/import.service';

const customerService = new CustomerService();

export class CustomerController {
  async getCustomers(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const { search, sector, companySize, sortBy, sortOrder } = req.query;

      const customers = await customerService.getTenantCustomers(tenantId, {
        search: search as string,
        sector: sector as string,
        companySize: companySize as string,
        sortBy: sortBy as string,
        sortOrder: (sortOrder as 'ASC' | 'DESC') || 'ASC',
      });

      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching customers', error });
    }
  }

  async getCustomer(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const customer = await customerService.getCustomerById(
        req.params.id,
        tenantId
      );
      if (!customer) {
        res.status(404).json({ message: 'Customer not found' });
        return;
      }

      res.json(customer);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching customer', error });
    }
  }

  async createCustomer(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const { name, email, phone, address, postalCode, city, country, sector, companySize, taxId, paymentTermsDays, paymentMethods, creditLimit } = req.body;

      if (!name || !email) {
        res.status(400).json({ message: 'Name and email are required' });
        return;
      }

      const customer = await customerService.createCustomer(
        {
          name,
          email,
          phone,
          address,
          postalCode,
          city,
          country,
          sector,
          companySize,
          taxId,
          paymentTermsDays,
          paymentMethods,
          creditLimit,
        },
        tenantId
      );

      res.status(201).json(customer);
    } catch (error: any) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(400).json({ message: 'Email already exists for this tenant' });
        return;
      }
      res.status(500).json({ message: 'Error creating customer', error });
    }
  }

  async updateCustomer(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const customer = await customerService.updateCustomer(
        req.params.id,
        tenantId,
        req.body
      );

      res.json(customer);
    } catch (error: any) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(400).json({ message: 'Email already exists for this tenant' });
        return;
      }
      if (error.message === 'Customer not found') {
        res.status(404).json({ message: 'Customer not found' });
        return;
      }
      res.status(500).json({ message: 'Error updating customer', error });
    }
  }

  async deleteCustomer(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      await customerService.deleteCustomer(req.params.id, tenantId);
      res.json({ message: 'Customer deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Customer not found') {
        res.status(404).json({ message: 'Customer not found' });
        return;
      }
      res.status(500).json({ message: 'Error deleting customer', error });
    }
  }

  async importCustomers(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const file = (req as any).file;
      if (!file) {
        res.status(400).json({ message: 'No file uploaded' });
        return;
      }

      const fileContent = file.buffer.toString('utf-8');
      const ext = file.originalname.split('.').pop()?.toLowerCase();

      let parsedData;
      if (ext === 'csv') {
        parsedData = ImportService.parseCSV(fileContent);
      } else if (ext === 'tsv' || ext === 'txt') {
        parsedData = ImportService.parseTSV(fileContent);
      } else {
        res.status(400).json({ message: 'Invalid file format' });
        return;
      }

      const normalizedData = ImportService.normalizeHeaders(parsedData);
      const validationResults = ImportService.validateCustomerData(normalizedData);

      if (validationResults.errors.length > 0) {
        res.status(400).json({
          message: 'Validation failed',
          errors: validationResults.errors,
          warnings: validationResults.warnings,
        });
        return;
      }

      const result = await customerService.importCustomers(
        validationResults.data,
        tenantId
      );

      res.json(result);
    } catch (error) {
      res.status(500).json({ message: 'Error importing customers', error });
    }
  }

  async getCustomersBySegment(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const { sector, companySize } = req.query;

      const customers = await customerService.getCustomersBySegment(
        tenantId,
        sector as string,
        companySize as string
      );

      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching customer segments', error });
    }
  }
}

export default new CustomerController();
