import { Router } from 'express';
import ExpenseController from '../controllers/expense.controller';
import ExpenseCategoryController from '../controllers/expense-category.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// ════════════════════════════════════════════════════════════
// 🏷️ CATÉGORIES DE DÉPENSES (MUST BE BEFORE GENERIC ROUTES)
// ════════════════════════════════════════════════════════════

/**
 * @route POST /api/expenses/categories
 * @desc Créer une catégorie de dépense
 * @access Protected (Accountant)
 */
router.post('/categories', authMiddleware, ExpenseCategoryController.createCategory);

/**
 * @route POST /api/expenses/categories/init-defaults
 * @desc Initialiser les catégories par défaut
 * @access Protected (Accountant)
 */
router.post('/categories/init-defaults', authMiddleware, ExpenseCategoryController.initializeDefaults);

/**
 * @route GET /api/expenses/categories
 * @desc Récupérer les catégories du tenant
 * @access Protected
 */
router.get('/categories', authMiddleware, ExpenseCategoryController.getCategories);

/**
 * @route GET /api/expenses/categories/statistics
 * @desc Récupérer les stats par catégorie
 * @access Protected (Accountant, Business Owner)
 */
router.get('/categories/statistics', authMiddleware, ExpenseCategoryController.getStatistics);

/**
 * @route PATCH /api/expenses/categories/:categoryId
 * @desc Mettre à jour une catégorie
 * @access Protected (Accountant)
 */
router.patch('/categories/:categoryId', authMiddleware, ExpenseCategoryController.updateCategory);

/**
 * @route GET /api/expenses/categories/:categoryId
 * @desc Récupérer une catégorie par ID
 * @access Protected
 */
router.get('/categories/:categoryId', authMiddleware, ExpenseCategoryController.getCategory);

/**
 * @route DELETE /api/expenses/categories/:categoryId
 * @desc Supprimer une catégorie
 * @access Protected (Accountant)
 */
router.delete('/categories/:categoryId', authMiddleware, ExpenseCategoryController.deleteCategory);

// ════════════════════════════════════════════════════════════
// 📋 DÉPENSES - Main routes
// ════════════════════════════════════════════════════════════

/**
 * @route POST /api/expenses
 * @desc Créer une nouvelle dépense
 * @access Protected (Team Member)
 */
router.post('/', authMiddleware, ExpenseController.createExpense);

/**
 * @route POST /api/expenses/anomalies/detect
 * @desc Lancer la détection d'anomalies manuellement
 * @access Protected (Accountant)
 */
router.post('/anomalies/detect', authMiddleware, ExpenseController.runAnomalyDetection);

/**
 * @route GET /api/expenses/statistics
 * @desc Récupérer les statistiques des dépenses
 * @access Protected (Accountant, Business Owner)
 */
router.get('/statistics', authMiddleware, ExpenseController.getStatistics);

/**
 * @route GET /api/expenses/anomalies/list
 * @desc Récupérer les anomalies détectées
 * @access Protected (Accountant)
 */
router.get('/anomalies/list', authMiddleware, ExpenseController.getAnomalies);

/**
 * @route GET /api/expenses
 * @desc Récupérer les dépenses du tenant avec filtres
 * @access Protected
 */
router.get('/', authMiddleware, ExpenseController.getExpenses);

/**
 * @route POST /api/expenses/:expenseId/validate
 * @desc Valider une dépense par un comptable
 * @access Protected (Accountant)
 */
router.post('/:expenseId/validate', authMiddleware, ExpenseController.validateExpense);

/**
 * @route POST /api/expenses/:expenseId/reject
 * @desc Rejeter une dépense
 * @access Protected (Accountant)
 */
router.post('/:expenseId/reject', authMiddleware, ExpenseController.rejectExpense);

/**
 * @route POST /api/expenses/:expenseId/anomalies/:anomalyId/false-positive
 * @desc Marquer une anomalie comme faux positif
 * @access Protected (Accountant)
 */
router.post(
  '/:expenseId/anomalies/:anomalyId/false-positive',
  authMiddleware,
  ExpenseController.markAnomalyAsFalsePositive
);

/**
 * @route PATCH /api/expenses/:expenseId
 * @desc Mettre à jour une dépense
 * @access Protected (Accountant)
 */
router.patch('/:expenseId', authMiddleware, ExpenseController.updateExpense);

/**
 * @route GET /api/expenses/:expenseId
 * @desc Récupérer une dépense par ID
 * @access Protected
 */
router.get('/:expenseId', authMiddleware, ExpenseController.getExpense);

/**
 * @route DELETE /api/expenses/:expenseId
 * @desc Supprimer une dépense
 * @access Protected (Team Member)
 */
router.delete('/:expenseId', authMiddleware, ExpenseController.deleteExpense);

export default router;
