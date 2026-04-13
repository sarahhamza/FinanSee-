import { Request, Response } from 'express';
import ExpenseCategoryService from '../services/expense-category.service';
import { logger } from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      userId?: string;
    }
  }
}

class ExpenseCategoryController {
  /**
   * Créer une nouvelle catégorie
   */
  async createCategory(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { name, description, color, icon, isDefault } = req.body;

      if (!name) {
        res.status(400).json({ message: 'Le nom de la catégorie est obligatoire' });
        return;
      }

      const category = await ExpenseCategoryService.createCategory(tenantId, userId, {
        name,
        description,
        color,
        icon,
        isDefault,
      });

      res.status(201).json({
        message: 'Catégorie créée',
        category,
      });
    } catch (error: any) {
      logger.error('Erreur création catégorie:', error);
      res.status(error.message?.includes('existe déjà') ? 409 : 500).json({
        message: error.message || 'Erreur serveur',
      });
    }
  }

  /**
   * Récupère les catégories du tenant
   */
  async getCategories(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;

      const categories = await ExpenseCategoryService.getTenantCategories(tenantId);

      res.json(categories);
    } catch (error) {
      logger.error('Erreur récupération catégories:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère une catégorie
   */
  async getCategory(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { categoryId } = req.params;

      const category = await ExpenseCategoryService.getCategoryById(categoryId, tenantId);

      res.json(category);
    } catch (error) {
      logger.error('Erreur récupération catégorie:', error);
      res.status(404).json({ message: 'Catégorie non trouvée' });
    }
  }

  /**
   * Met à jour une catégorie
   */
  async updateCategory(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { categoryId } = req.params;
      const { name, description, color, icon, isDefault } = req.body;

      const category = await ExpenseCategoryService.updateCategory(
        categoryId,
        tenantId,
        {
          name,
          description,
          color,
          icon,
          isDefault,
        },
        userId
      );

      res.json({
        message: 'Catégorie mise à jour',
        category,
      });
    } catch (error: any) {
      logger.error('Erreur mise à jour catégorie:', error);
      res.status(error.message?.includes('existe déjà') ? 409 : 404).json({
        message: error.message || 'Erreur serveur',
      });
    }
  }

  /**
   * Supprime une catégorie
   */
  async deleteCategory(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { categoryId } = req.params;

      await ExpenseCategoryService.deleteCategory(categoryId, tenantId);

      res.json({ message: 'Catégorie supprimée' });
    } catch (error) {
      logger.error('Erreur suppression catégorie:', error);
      res.status(404).json({ message: 'Catégorie non trouvée' });
    }
  }

  /**
   * Initialise les catégories par défaut
   */
  async initializeDefaults(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;

      const categories = await ExpenseCategoryService.initializeDefaultCategories(tenantId, userId);

      res.status(201).json({
        message: `${categories.length} catégories par défaut créées`,
        categories,
      });
    } catch (error) {
      logger.error('Erreur initialisation catégories:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère les statistiques par catégorie
   */
  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { startDate, endDate } = req.query;

      const stats = await ExpenseCategoryService.getCategoryStatistics(
        tenantId,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
      );

      res.json(stats);
    } catch (error) {
      logger.error('Erreur statistiques catégories:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }
}

export default new ExpenseCategoryController();
