import { Router } from 'express';
import { TaxRateController } from '../controllers/tax-rate.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// US-16: Tax rate management
router.post('/', TaxRateController.createTaxRate);
router.get('/', TaxRateController.getTaxRates);
router.put('/:id', TaxRateController.updateTaxRate);
router.delete('/:id', TaxRateController.deleteTaxRate);

export default router;
