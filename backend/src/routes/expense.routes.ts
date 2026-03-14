import { Router } from 'express';
import { ExpenseController } from '../controllers/expense.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
router.use(authMiddleware);

router.get('/stats', ExpenseController.getStats);
router.get('/by-category', ExpenseController.getByCategory);
router.get('/categories', ExpenseController.getCategories);
router.post('/categories', ExpenseController.createCategory);
router.get('/', ExpenseController.getAll);
router.get('/:id', ExpenseController.getById);
router.post('/', ExpenseController.create);
router.put('/:id', ExpenseController.update);
router.patch('/:id/status', ExpenseController.updateStatus);
router.delete('/:id', ExpenseController.delete);

export default router;
