import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route POST /api/products/import
 * @desc Import products from CSV/TSV file
 * @access Protected (Accountant)
 */
router.post('/import', authMiddleware, ProductController.importProducts);

/**
 * @route POST /api/products
 * @desc Create a new product
 * @access Protected (Accountant)
 */
router.post('/', authMiddleware, ProductController.createProduct);

/**
 * @route GET /api/products
 * @desc Get all products for current tenant
 * @access Protected
 */
router.get('/', authMiddleware, ProductController.getTenantProducts);

/**
 * @route GET /api/products/:productId
 * @desc Get product by ID
 * @access Protected
 */
router.get('/:productId', authMiddleware, ProductController.getProductById);

/**
 * @route PATCH /api/products/:productId
 * @desc Update product
 * @access Protected (Accountant)
 */
router.patch('/:productId', authMiddleware, ProductController.updateProduct);

/**
 * @route PATCH /api/products/:productId/deactivate
 * @desc Deactivate product
 * @access Protected (Accountant)
 */
router.patch('/:productId/deactivate', authMiddleware, ProductController.deactivateProduct);

/**
 * @route GET /api/products/category/:category
 * @desc Get products by category
 * @access Protected
 */
router.get('/category/:category', authMiddleware, ProductController.getProductsByCategory);

/**
 * @route DELETE /api/products/:productId
 * @desc Delete product permanently
 * @access Protected (Accountant)
 */
router.delete('/:productId', authMiddleware, ProductController.deleteProduct);

export default router;
