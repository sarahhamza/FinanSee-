import { ExpenseCategory, Expense } from '../models';
import { logger } from '../utils/logger';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

interface CreateCategoryInput {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
}

interface UpdateCategoryInput {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
}

class ExpenseCategoryService {
  /**
   * Crée une nouvelle catégorie
   */
  async createCategory(
    tenantId: string,
    userId: string,
    data: CreateCategoryInput
  ) {
    try {
      // Vérifier l'unicité du nom par tenant
      const existing = await ExpenseCategory.findOne({
        where: {
          tenantId,
          name: data.name,
        },
      });

      if (existing) {
        throw new Error(`Catégorie "${data.name}" existe déjà`);
      }

      const category = await ExpenseCategory.create({
        tenantId,
        name: data.name,
        description: data.description,
        color: data.color || '#3B82F6',
        icon: data.icon,
        isDefault: data.isDefault || false,
        createdBy: userId,
      });

      logger.info(`✅ Catégorie créée: ${category.id}`);
      return category;
    } catch (error) {
      logger.error('Erreur création catégorie:', error);
      throw error;
    }
  }

  /**
   * Récupère toutes les catégories d'un tenant
   */
  async getTenantCategories(tenantId: string) {
    const categories = await ExpenseCategory.findAll({
      where: { tenantId },
      order: [['isDefault', 'DESC'], ['name', 'ASC']],
      include: [
        {
          model: Expense,
          as: 'expenses',
          attributes: ['id'],
          required: false,
        },
      ],
    });

    return categories;
  }

  /**
   * Récupère une catégorie par ID
   */
  async getCategoryById(categoryId: string, tenantId: string) {
    const category = await ExpenseCategory.findOne({
      where: { id: categoryId, tenantId },
    });

    if (!category) {
      throw new Error('Catégorie non trouvée');
    }

    return category;
  }

  /**
   * Met à jour une catégorie
   */
  async updateCategory(
    categoryId: string,
    tenantId: string,
    data: UpdateCategoryInput,
    userId: string
  ) {
    const category = await ExpenseCategory.findOne({
      where: { id: categoryId, tenantId },
    });

    if (!category) {
      throw new Error('Catégorie non trouvée');
    }

    // Vérifier unicité du nom si modifié
    if (data.name && data.name !== category.name) {
      const existing = await ExpenseCategory.findOne({
        where: {
          tenantId,
          name: data.name,
          id: { [Op.ne]: categoryId },
        },
      });

      if (existing) {
        throw new Error(`Catégorie "${data.name}" existe déjà`);
      }
    }

    await category.update({
      ...data,
      updatedBy: userId,
    });

    logger.info(`✅ Catégorie mise à jour: ${categoryId}`);
    return category;
  }

  /**
   * Supprime une catégorie (soft delete si dépenses associées)
   */
  async deleteCategory(categoryId: string, tenantId: string) {
    const category = await ExpenseCategory.findOne({
      where: { id: categoryId, tenantId },
    });

    if (!category) {
      throw new Error('Catégorie non trouvée');
    }

    // Vérifier si des dépenses sont associées
    const expenseCount = await Expense.count({
      where: { categoryId },
    });

    if (expenseCount > 0) {
      // Soft delete uniquement
      await category.destroy();
      logger.info(`🗑️ Catégorie soft-deleted (${expenseCount} dépenses): ${categoryId}`);
    } else {
      // Hard delete
      await category.destroy({ force: true });
      logger.info(`🗑️ Catégorie supprimée: ${categoryId}`);
    }
  }

  /**
   * Initialise les catégories par défaut pour un tenant
   */
  async initializeDefaultCategories(tenantId: string, createdBy: string) {
    const defaultCategories = [
      { name: 'Fournitures', color: '#3B82F6', icon: 'briefcase' },
      { name: 'Déplacements', color: '#8B5CF6', icon: 'car' },
      { name: 'Repas & Divertissement', color: '#EC4899', icon: 'utensils' },
      { name: 'Hébergement', color: '#F59E0B', icon: 'hotel' },
      { name: 'Services', color: '#10B981', icon: 'wrench' },
      { name: 'Télécommunications', color: '#06B6D4', icon: 'phone' },
      { name: 'Maintenance', color: '#6366F1', icon: 'tools' },
      { name: 'Autres', color: '#6B7280', icon: 'question' },
    ];

    const created = [];

    for (const cat of defaultCategories) {
      try {
        const category = await ExpenseCategory.create({
          tenantId,
          ...cat,
          isDefault: true,
          createdBy,
        });
        created.push(category);
      } catch (error: any) {
        // Ignorer si déjà existe
        if (!error.message.includes('existe déjà')) {
          logger.error(`Erreur création catégorie default ${cat.name}:`, error);
        }
      }
    }

    logger.info(`✅ ${created.length} catégories par défaut créées`);
    return created;
  }

  /**
   * Récupère les statistiques de dépenses par catégorie
   */
  async getCategoryStatistics(tenantId: string, startDate?: Date, endDate?: Date) {
    const where: any = { tenantId };

    if (startDate || endDate) {
      where.expenseDate = {};
      if (startDate) where.expenseDate[Op.gte] = startDate;
      if (endDate) where.expenseDate[Op.lte] = endDate;
    }

    const stats = await ExpenseCategory.findAll({
      where: { tenantId },
      include: [
        {
          model: Expense,
          as: 'expenses',
          attributes: [],
          where,
          required: false,
        },
      ],
      attributes: [
        'id',
        'name',
        'color',
        [sequelize.fn('COUNT', sequelize.col('expenses.id')), 'expenseCount'],
        [sequelize.fn('SUM', sequelize.col('expenses.amount')), 'totalAmount'],
        [sequelize.fn('AVG', sequelize.col('expenses.amount')), 'averageAmount'],
      ],
      group: ['ExpenseCategory.id'],
      subQuery: false,
      raw: true,
    });

    return stats;
  }
}

export default new ExpenseCategoryService();
