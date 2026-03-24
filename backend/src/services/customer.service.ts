import { Customer } from '../models/customer.model';
import { Op } from 'sequelize';

export class CustomerService {
  async getTenantCustomers(
    tenantId: string,
    filters?: {
      search?: string;
      sector?: string;
      companySize?: string;
      isActive?: boolean;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
    }
  ) {
    const where: any = { tenantId };

    if (filters?.hasOwnProperty('isActive')) {
      where.isActive = filters.isActive;
    } else {
      where.isActive = true;
    }

    if (filters?.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { email: { [Op.iLike]: `%${filters.search}%` } },
        { city: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    if (filters?.sector) {
      where.sector = filters.sector;
    }

    if (filters?.companySize) {
      where.companySize = filters.companySize;
    }

    const order: any[] = [];
    if (filters?.sortBy) {
      order.push([filters.sortBy, filters?.sortOrder || 'ASC']);
    } else {
      order.push(['created_at', 'DESC']);
    }

    return await Customer.findAll({
      where,
      order,
      attributes: { exclude: ['deletedAt'] },
    });
  }

  async getCustomerById(id: string, tenantId: string) {
    return await Customer.findOne({
      where: { id, tenantId },
      attributes: { exclude: ['deletedAt'] },
    });
  }

  async createCustomer(data: any, tenantId: string) {
    return await Customer.create({
      ...data,
      tenantId,
    });
  }

  async updateCustomer(id: string, tenantId: string, data: any) {
    const customer = await this.getCustomerById(id, tenantId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    return await customer.update(data);
  }

  async deleteCustomer(id: string, tenantId: string) {
    const customer = await this.getCustomerById(id, tenantId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    return await customer.destroy();
  }

  async getCustomersBySegment(
    tenantId: string,
    sector?: string,
    companySize?: string
  ) {
    const where: any = { tenantId, isActive: true };

    if (sector) {
      where.sector = sector;
    }

    if (companySize) {
      where.companySize = companySize;
    }

    return await Customer.findAll({
      where,
      attributes: { exclude: ['deletedAt'] },
    });
  }

  async updateLastCommunication(id: string, tenantId: string) {
    return await this.updateCustomer(id, tenantId, {
      lastCommunicationDate: new Date(),
    });
  }

  async importCustomers(customers: any[], tenantId: string) {
    const imported: any[] = [];
    const errors: any[] = [];

    for (let i = 0; i < customers.length; i++) {
      try {
        const customerData = {
          ...customers[i],
          tenantId,
        };

        const existing = await Customer.findOne({
          where: {
            tenantId,
            email: customers[i].email,
          },
        });

        let customer;
        if (existing) {
          customer = await existing.update(customerData);
          imported.push({
            ...customer.toJSON(),
            status: 'updated',
            row: i + 2,
          });
        } else {
          customer = await this.createCustomer(customerData, tenantId);
          imported.push({
            ...customer.toJSON(),
            status: 'created',
            row: i + 2,
          });
        }
      } catch (error: any) {
        errors.push({
          row: i + 2,
          message: error.message,
        });
      }
    }

    return { imported, errors };
  }
}
