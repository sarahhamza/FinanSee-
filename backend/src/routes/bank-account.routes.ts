import express from 'express';
import bankAccountController from '../controllers/bank-account.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all bank accounts with filters
router.get('/', bankAccountController.getBankAccounts.bind(bankAccountController));

// Get default bank account
router.get('/default/account', bankAccountController.getDefaultBankAccount.bind(bankAccountController));

// Get a specific bank account
router.get('/:id', bankAccountController.getBankAccount.bind(bankAccountController));

// Create a new bank account
router.post('/', bankAccountController.createBankAccount.bind(bankAccountController));

// Update a bank account
router.put('/:id', bankAccountController.updateBankAccount.bind(bankAccountController));

// Delete a bank account
router.delete('/:id', bankAccountController.deleteBankAccount.bind(bankAccountController));

export default router;
