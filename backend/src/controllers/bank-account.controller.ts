import { Request, Response } from 'express';
import { BankAccountService } from '../services/bank-account.service';

const bankAccountService = new BankAccountService();

export class BankAccountController {
  async getBankAccounts(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const { search, isActive, sortBy, sortOrder } = req.query;

      const bankAccounts = await bankAccountService.getTenantBankAccounts(tenantId, {
        search: search as string,
        isActive: isActive ? isActive === 'true' : undefined,
        sortBy: sortBy as string,
        sortOrder: (sortOrder as 'ASC' | 'DESC') || 'ASC',
      });

      res.json(bankAccounts);
    } catch (error) {
      console.error('Bank Account Controller - getBankAccounts error:', error);
      const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
      const errorStack = error instanceof Error ? error.stack : '';
      res.status(500).json({ 
        message: 'Error fetching bank accounts', 
        error: errorMessage,
        stack: errorStack
      });
    }
  }

  async getBankAccount(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const bankAccount = await bankAccountService.getBankAccountById(
        req.params.id,
        tenantId
      );
      if (!bankAccount) {
        res.status(404).json({ message: 'Bank account not found' });
        return;
      }

      res.json(bankAccount);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching bank account', error });
    }
  }

  async createBankAccount(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const {
        bankName,
        bankIban,
        bankBic,
        accountHolder,
        accountNumber,
        routingNumber,
        swiftCode,
        logoUrl,
        isDefault,
      } = req.body;

      // Validate required fields
      if (!bankName || !bankIban || !bankBic || !accountHolder || !accountNumber) {
        res.status(400).json({
          message: 'Bank name, IBAN, BIC, account holder, and account number are required',
        });
        return;
      }

      // Build data object, only including defined values
      const bankAccountData: any = {
        bankName,
        bankIban,
        bankBic,
        accountHolder,
        accountNumber,
      };

      if (routingNumber !== undefined) bankAccountData.routingNumber = routingNumber;
      if (swiftCode !== undefined) bankAccountData.swiftCode = swiftCode;
      if (logoUrl !== undefined) bankAccountData.logoUrl = logoUrl;
      if (isDefault !== undefined) bankAccountData.isDefault = isDefault;

      console.log('BankAccountController - createBankAccount calling service with:', bankAccountData);

      const bankAccount = await bankAccountService.createBankAccount(
        bankAccountData,
        tenantId
      );

      res.status(201).json(bankAccount);
    } catch (error) {
      console.error('BankAccountController - createBankAccount error:', error);
      const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
      const errorStack = error instanceof Error ? error.stack : '';
      res.status(500).json({ 
        message: 'Error creating bank account', 
        error: errorMessage,
        stack: errorStack
      });
    }
  }

  async updateBankAccount(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const {
        bankName,
        bankIban,
        bankBic,
        accountHolder,
        accountNumber,
        routingNumber,
        swiftCode,
        logoUrl,
        isDefault,
        isActive,
      } = req.body;

      // Build data object, only including defined values
      const updateData: any = {};
      if (bankName !== undefined) updateData.bankName = bankName;
      if (bankIban !== undefined) updateData.bankIban = bankIban;
      if (bankBic !== undefined) updateData.bankBic = bankBic;
      if (accountHolder !== undefined) updateData.accountHolder = accountHolder;
      if (accountNumber !== undefined) updateData.accountNumber = accountNumber;
      if (routingNumber !== undefined) updateData.routingNumber = routingNumber;
      if (swiftCode !== undefined) updateData.swiftCode = swiftCode;
      if (logoUrl !== undefined) updateData.logoUrl = logoUrl;
      if (isDefault !== undefined) updateData.isDefault = isDefault;
      if (isActive !== undefined) updateData.isActive = isActive;

      console.log('BankAccountController - updateBankAccount calling service with:', updateData);

      const bankAccount = await bankAccountService.updateBankAccount(
        req.params.id,
        tenantId,
        updateData
      );

      res.json(bankAccount);
    } catch (error) {
      if ((error as Error).message === 'Bank account not found') {
        res.status(404).json({ message: 'Bank account not found' });
        return;
      }
      console.error('BankAccountController - updateBankAccount error:', error);
      const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
      const errorStack = error instanceof Error ? error.stack : '';
      res.status(500).json({ 
        message: 'Error updating bank account', 
        error: errorMessage,
        stack: errorStack
      });
    }
  }

  async deleteBankAccount(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      await bankAccountService.deleteBankAccount(req.params.id, tenantId);
      res.status(204).send();
    } catch (error) {
      if ((error as Error).message === 'Bank account not found') {
        res.status(404).json({ message: 'Bank account not found' });
        return;
      }
      res.status(500).json({ message: 'Error deleting bank account', error });
    }
  }

  async getDefaultBankAccount(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.currentTenantId;
      if (!tenantId) {
        res.status(401).json({ message: 'Tenant ID not found' });
        return;
      }

      const bankAccount = await bankAccountService.getDefaultBankAccount(tenantId);
      res.json(bankAccount);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching default bank account', error });
    }
  }
}

export default new BankAccountController();
