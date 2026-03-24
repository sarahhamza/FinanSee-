import { Router } from 'express';
import { SupplierController } from '../controllers/supplier.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route POST /api/suppliers/import
 * @desc Import suppliers from CSV/TSV file
 * @access Protected (Accountant)
 */
router.post('/import', authMiddleware, SupplierController.importSuppliers);

/**
 * @route POST /api/suppliers
 * @desc Create a new supplier
 * @access Protected (Accountant)
 */
router.post('/', authMiddleware, SupplierController.createSupplier);

/**
 * @route GET /api/suppliers
 * @desc Get all suppliers for current tenant
 * @access Protected
 */
router.get('/', authMiddleware, SupplierController.getTenantSuppliers);

/**
 * @route GET /api/suppliers/:supplierId
 * @desc Get supplier by ID
 * @access Protected
 */
router.get('/:supplierId', authMiddleware, SupplierController.getSupplierById);

/**
 * @route PATCH /api/suppliers/:supplierId
 * @desc Update supplier
 * @access Protected (Accountant)
 */
router.patch('/:supplierId', authMiddleware, SupplierController.updateSupplier);

/**
 * @route PATCH /api/suppliers/:supplierId/deactivate
 * @desc Deactivate supplier
 * @access Protected (Accountant)
 */
router.patch('/:supplierId/deactivate', authMiddleware, SupplierController.deactivateSupplier);

/**
 * @route PATCH /api/suppliers/:supplierId/evaluation
 * @desc Update supplier evaluation score
 * @access Protected (Accountant)
 */
router.patch('/:supplierId/evaluation', authMiddleware, SupplierController.updateEvaluationScore);

/**
 * @route GET /api/suppliers/category/:category
 * @desc Get suppliers by category
 * @access Protected
 */
router.get('/category/:category', authMiddleware, SupplierController.getSuppliersByCategory);

/**
 * @route DELETE /api/suppliers/:supplierId
 * @desc Delete supplier permanently
 * @access Protected (Accountant)
 */
router.delete('/:supplierId', authMiddleware, SupplierController.deleteSupplier);

export default router;
