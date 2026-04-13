import { BankAccount } from '../models/bank-account.model';
import { Op } from 'sequelize';

export class BankAccountService {
  async getTenantBankAccounts(
    tenantId: string,
    filters?: {
      search?: string;
      isActive?: boolean;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
    }
  ) {
    try {
      const where: any = { tenantId };

      // Only add isActive if it's explicitly provided and not undefined
      if (filters?.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      if (filters?.search) {
        where[Op.or] = [
          { bankName: { [Op.iLike]: `%${filters.search}%` } },
          { accountHolder: { [Op.iLike]: `%${filters.search}%` } },
          { bankIban: { [Op.iLike]: `%${filters.search}%` } },
        ];
      }

      const order: any[] = [];
      if (filters?.sortBy) {
        order.push([filters.sortBy, filters?.sortOrder || 'ASC']);
      } else {
        order.push(['isDefault', 'DESC']);
        order.push(['createdAt', 'DESC']);
      }

      console.log('BankAccountService - getTenantBankAccounts called with tenantId:', tenantId);
      console.log('Query where:', where);
      
      const result = await BankAccount.findAll({
        where,
        order,
        attributes: { exclude: ['deletedAt'] },
      });
      
      console.log('BankAccountService - Found', result.length, 'bank accounts');
      return result;
    } catch (error) {
      console.error('BankAccountService - getTenantBankAccounts error:', error);
      throw error;
    }
  }

  async getBankAccountById(id: string, tenantId: string) {
    return await BankAccount.findOne({
      where: { id, tenantId },
      attributes: { exclude: ['deletedAt'] },
    });
  }

  async createBankAccount(data: any, tenantId: string) {
    try {
      console.log('BankAccountService - createBankAccount called with data:', data);
      console.log('BankAccountService - tenantId:', tenantId);

      // If this is the first bank account or marked as default, set it as default
      const existingAccounts = await BankAccount.count({
        where: { tenantId, isActive: true },
      });

      const isDefault = data.isDefault || existingAccounts === 0;
      console.log('BankAccountService - isDefault:', isDefault, 'existingAccounts:', existingAccounts);

      // If setting as default, unset other default accounts
      if (isDefault) {
        console.log('BankAccountService - Unsetting other default accounts');
        await BankAccount.update(
          { isDefault: false },
          { where: { tenantId, isDefault: true } }
        );
      }

      const bankAccountData = {
        ...data,
        tenantId,
        isDefault,
      };
      console.log('BankAccountService - Creating bank account with:', bankAccountData);

      const result = await BankAccount.create(bankAccountData);
      console.log('BankAccountService - Bank account created successfully:', result.id);
      return result;
    } catch (error) {
      console.error('BankAccountService - createBankAccount error:', error);
      throw error;
    }
  }

  async updateBankAccount(id: string, tenantId: string, data: any) {
    try {
      console.log('BankAccountService - updateBankAccount called with id:', id, 'data:', data);
      const bankAccount = await this.getBankAccountById(id, tenantId);
      if (!bankAccount) {
        throw new Error('Bank account not found');
      }

      // If setting as default, unset other default accounts
      if (data.isDefault && !bankAccount.isDefault) {
        console.log('BankAccountService - Unsetting other default accounts for update');
        await BankAccount.update(
          { isDefault: false },
          { where: { tenantId, isDefault: true, id: { [Op.ne]: id } } }
        );
      }

      const result = await bankAccount.update(data);
      console.log('BankAccountService - Bank account updated successfully');
      return result;
    } catch (error) {
      console.error('BankAccountService - updateBankAccount error:', error);
      throw error;
    }
  }

  async deleteBankAccount(id: string, tenantId: string) {
    try {
      console.log('BankAccountService - deleteBankAccount called with id:', id);
      const bankAccount = await this.getBankAccountById(id, tenantId);
      if (!bankAccount) {
        throw new Error('Bank account not found');
      }

      // If deleting default account, set another as default
      if (bankAccount.isDefault) {
        console.log('BankAccountService - Finding next default account');
        const nextDefault = await BankAccount.findOne({
          where: { tenantId, id: { [Op.ne]: id }, isActive: true },
          order: [['createdAt', 'DESC']],
        });

        if (nextDefault) {
          console.log('BankAccountService - Setting new default account');
          await nextDefault.update({ isDefault: true });
        }
      }

      await bankAccount.destroy();
      console.log('BankAccountService - Bank account deleted successfully');
      return bankAccount;
    } catch (error) {
      console.error('BankAccountService - deleteBankAccount error:', error);
      throw error;
    }
  }

  async getDefaultBankAccount(tenantId: string) {
    return await BankAccount.findOne({
      where: { tenantId, isDefault: true, isActive: true },
      attributes: { exclude: ['deletedAt'] },
    });
  }

  async getBankAccountsByTenant(tenantId: string) {
    return await BankAccount.findAll({
      where: { tenantId, isActive: true },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']],
      attributes: { exclude: ['deletedAt'] },
    });
  }
}
