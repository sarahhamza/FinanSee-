import {
  Expense,
  ExpenseAttachment,
  ExpenseCategory,
  ExpenseAnomaly,
  Supplier,
  User,
} from '../models';
import { logger } from '../utils/logger';
import ExpenseAnomalyDetectionService from './expense-anomaly-detection.service';
import { Op } from 'sequelize';

interface CreateExpenseInput {
  categoryId: string;
  supplierId?: string;
  supplierName: string;
  amountHT: number;
  vatRate: number;
  expenseDate: Date;
  description?: string;
  reference?: string;
  notes?: string;
}

interface UpdateExpenseInput {
  categoryId?: string;
  supplierId?: string;
  supplierName?: string;
  amountHT?: number;
  vatRate?: number;
  expenseDate?: Date;
  description?: string;
  reference?: string;
  status?: 'pending' | 'categorized' | 'validated' | 'rejected';
  notes?: string;
  internalNotes?: string;
}

interface ExpenseFilters {
  categoryId?: string;
  supplierId?: string;
  status?: 'pending' | 'categorized' | 'validated' | 'rejected';
  hasAnomaly?: boolean;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

class ExpenseService {
  /**
   * Crée une nouvelle dépense
   */
  async createExpense(tenantId: string, userId: string, data: CreateExpenseInput) {
    try {
      // Calculer les totaux
      const vatAmount = data.amountHT * (data.vatRate / 100);
      const amount = data.amountHT + vatAmount;

      const expense = await Expense.create({
        tenantId,
        categoryId: data.categoryId,
        supplierId: data.supplierId,
        supplierName: data.supplierName,
        amountHT: data.amountHT,
        vatRate: data.vatRate,
        vatAmount,
        amount,
        expenseDate: data.expenseDate,
        description: data.description,
        reference: data.reference,
        notes: data.notes,
        createdBy: userId,
        status: 'pending',
      });

      logger.info(`✅ Dépense créée: ${expense.id}`);

      // Lancer détection anomalies en arrière-plan
      this.detectAnomaliesAsync(tenantId);

      return await this.getExpenseById(expense.id, tenantId);
    } catch (error) {
      logger.error('Erreur création dépense:', error);
      throw error;
    }
  }

  /**
   * Récupère une dépense par ID
   */
  async getExpenseById(expenseId: string, tenantId: string) {
    const expense = await Expense.findOne({
      where: { id: expenseId, tenantId },
      include: [
        { model: ExpenseCategory, as: 'category' },
        { model: Supplier, as: 'supplier' },
        { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'validator', attributes: ['id', 'firstName', 'lastName'] },
        { model: ExpenseAttachment, as: 'attachments' },
        { model: ExpenseAnomaly, as: 'anomalies' },
      ],
    });

    if (!expense) {
      throw new Error('Dépense non trouvée');
    }

    return expense;
  }

  /**
   * Récupère les dépenses d'un tenant avec filtres
   */
  async getTenantExpenses(
    tenantId: string,
    filters?: ExpenseFilters,
    pagination?: { limit: number; offset: number }
  ) {
    const where: any = { tenantId };

    if (filters?.categoryId) where.categoryId = filters.categoryId;
    if (filters?.supplierId) where.supplierId = filters.supplierId;
    if (filters?.status) where.status = filters.status;
    if (filters?.hasAnomaly !== undefined) where.hasAnomaly = filters.hasAnomaly;

    if (filters?.startDate || filters?.endDate) {
      where.expenseDate = {};
      if (filters.startDate) where.expenseDate[Op.gte] = filters.startDate;
      if (filters.endDate) where.expenseDate[Op.lte] = filters.endDate;
    }

    if (filters?.search) {
      where[Op.or] = [
        { supplierName: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } },
        { reference: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    const { count, rows } = await Expense.findAndCountAll({
      where,
      include: [
        { model: ExpenseCategory, as: 'category', attributes: ['id', 'name', 'color'] },
        { model: Supplier, as: 'supplier', attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
      ],
      order: [['expenseDate', 'DESC']],
      limit: pagination?.limit,
      offset: pagination?.offset,
    });

    return { count, expenses: rows };
  }

  /**
   * Met à jour une dépense
   */
  async updateExpense(expenseId: string, tenantId: string, data: UpdateExpenseInput, userId: string) {
    const expense = await Expense.findOne({ where: { id: expenseId, tenantId } });

    if (!expense) {
      throw new Error('Dépense non trouvée');
    }

    // Recalculer les montants si nécessaire
    const updates: any = { ...data, updatedBy: userId };

    if (data.amountHT || data.vatRate) {
      const amountHT = data.amountHT || expense.amountHT;
      const vatRate = data.vatRate || expense.vatRate;
      const vatAmount = amountHT * (vatRate / 100);

      updates.amountHT = amountHT;
      updates.vatRate = vatRate;
      updates.vatAmount = vatAmount;
      updates.amount = amountHT + vatAmount;
    }

    await expense.update(updates);

    logger.info(`✅ Dépense mise à jour: ${expenseId}`);

    // Relancer détection si montant a changé
    if (data.amountHT) {
      this.detectAnomaliesAsync(tenantId);
    }

    return await this.getExpenseById(expenseId, tenantId);
  }

  /**
   * Valide une dépense par le comptable
   */
  async validateExpense(
    expenseId: string,
    tenantId: string,
    validatorId: string,
    notes?: string
  ) {
    const expense = await Expense.findOne({ where: { id: expenseId, tenantId } });

    if (!expense) {
      throw new Error('Dépense non trouvée');
    }

    await expense.update({
      status: 'validated',
      validatedBy: validatorId,
      validatedAt: new Date(),
      internalNotes: notes,
    });

    logger.info(`✅ Dépense validée: ${expenseId}`);
    return await this.getExpenseById(expenseId, tenantId);
  }

  /**
   * Rejette une dépense
   */
  async rejectExpense(expenseId: string, tenantId: string, reason: string) {
    const expense = await Expense.findOne({ where: { id: expenseId, tenantId } });

    if (!expense) {
      throw new Error('Dépense non trouvée');
    }

    await expense.update({
      status: 'rejected',
      internalNotes: reason,
    });

    logger.info(`❌ Dépense rejetée: ${expenseId}`);
    return await this.getExpenseById(expenseId, tenantId);
  }

  /**
   * Supprime une dépense (soft delete)
   */
  async deleteExpense(expenseId: string, tenantId: string) {
    const expense = await Expense.findOne({ where: { id: expenseId, tenantId } });

    if (!expense) {
      throw new Error('Dépense non trouvée');
    }

    await expense.destroy();
    logger.info(`🗑️ Dépense supprimée: ${expenseId}`);
  }

  /**
   * Marque une anomalie comme faux positif
   */
  async markAnomalyAsFalsePositive(
    anomalyId: string,
    expenseId: string,
    tenantId: string,
    userId: string,
    comment?: string
  ) {
    const anomaly = await ExpenseAnomaly.findOne({
      where: { id: anomalyId, expenseId, tenantId },
    });

    if (!anomaly) {
      throw new Error('Anomalie non trouvée');
    }

    await anomaly.update({
      isFalsePositive: true,
      status: 'resolved',
      reviewedBy: userId,
      reviewedAt: new Date(),
      reviewComment: comment,
    });

    // Mettre à jour la dépense
    const expense = await Expense.findOne({ where: { id: expenseId } });
    if (expense) {
      const otherAnomalies = await ExpenseAnomaly.findAll({
        where: { expenseId, isFalsePositive: false },
      });

      await expense.update({
        hasAnomaly: otherAnomalies.length > 0 ? true : false,
        isFalsePositive: otherAnomalies.length === 0,
      });
    }

    logger.info(`✅ Anomalie marquée comme faux positif: ${anomalyId}`);
    return anomaly;
  }

  /**
   * Récupère les anomalies d'un tenant
   */
  async getTenantAnomalies(
    tenantId: string,
    filters?: {
      type?: string;
      severity?: string;
      status?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination?: { limit: number; offset: number }
  ) {
    const where: any = { tenantId, isFalsePositive: false };

    if (filters?.type) where.type = filters.type;
    if (filters?.severity) where.severity = filters.severity;
    if (filters?.status) where.status = filters.status;

    if (filters?.startDate || filters?.endDate) {
      where.detectedAt = {};
      if (filters.startDate) where.detectedAt[Op.gte] = filters.startDate;
      if (filters.endDate) where.detectedAt[Op.lte] = filters.endDate;
    }

    const { count, rows } = await ExpenseAnomaly.findAndCountAll({
      where,
      include: [
        { model: Expense, as: 'expense', attributes: ['id', 'supplierName', 'amount', 'expenseDate'] },
        { model: Supplier, as: 'supplier', attributes: ['id', 'name'] },
        { model: ExpenseCategory, as: 'category', attributes: ['id', 'name'] },
      ],
      order: [['detectedAt', 'DESC']],
      limit: pagination?.limit,
      offset: pagination?.offset,
    });

    return { count, anomalies: rows };
  }

  /**
   * Calcule les statistiques des dépenses pour un tenant
   */
  async getExpenseStatistics(
    tenantId: string,
    startDate?: Date,
    endDate?: Date
  ) {
    try {
      const where: any = { tenantId };

      if (startDate || endDate) {
        where.expenseDate = {};
        if (startDate) where.expenseDate[Op.gte] = startDate;
        if (endDate) where.expenseDate[Op.lte] = endDate;
      }

      logger.info(`📊 Récupération statistiques pour tenant: ${tenantId}`, { startDate, endDate, where });

      // Récupérer TOUTES les dépenses d'abord (approche simple & fiable)
      const allExpenses = await Expense.findAll({
        where,
        attributes: ['id', 'status', 'categoryId', 'amount', 'amountHT', 'vatAmount'],
        include: [
          {
            model: ExpenseCategory,
            as: 'category',
            attributes: ['id', 'name', 'color'],
            required: false,
          },
        ],
      });

      logger.info(`✅ ${allExpenses.length} dépenses trouvées`);

      // Calculer les statistiques manuellement en TypeScript (plus fiable!)
      const overall: any[] = [];
      const statusMap = new Map<string, { status: string; totalAmount: number; totalHT: number; totalVAT: number; count: number; averageAmount: number }>();
      
      for (const expense of allExpenses) {
        const status = expense.status || 'pending';
        if (!statusMap.has(status)) {
          statusMap.set(status, {
            status,
            totalAmount: 0,
            totalHT: 0,
            totalVAT: 0,
            count: 0,
            averageAmount: 0,
          });
        }
        const item = statusMap.get(status)!;
        item.totalAmount += parseFloat(expense.amount as any);
        item.totalHT += parseFloat(expense.amountHT as any);
        item.totalVAT += parseFloat(expense.vatAmount as any);
        item.count += 1;
      }

      // Calculer moyennes
      for (const item of statusMap.values()) {
        item.averageAmount = item.count > 0 ? item.totalAmount / item.count : 0;
        overall.push(item);
      }

      logger.info(`✅ Statistiques par statut calculées:`, overall);

      // Statistiques par catégorie
      const categoryMap = new Map<string, { categoryId: string; category: any; count: number; totalAmount: number; totalHT: number }>();
      
      for (const expense of allExpenses) {
        const key = expense.categoryId || 'uncategorized';
        if (!categoryMap.has(key)) {
          categoryMap.set(key, {
            categoryId: expense.categoryId,
            category: (expense as any).category,
            count: 0,
            totalAmount: 0,
            totalHT: 0,
          });
        }
        const item = categoryMap.get(key)!;
        item.count += 1;
        item.totalAmount += parseFloat(expense.amount as any);
        item.totalHT += parseFloat(expense.amountHT as any);
      }

      const byCategory = Array.from(categoryMap.values());

      logger.info(`✅ Statistiques par catégorie calculées: ${byCategory.length} catégories`, byCategory);

      // Statistiques des anomalies
      const anomalies = await ExpenseAnomaly.findAll({
        where: { tenantId },
        attributes: ['id', 'severity'],
      });

      logger.info(`✅ ${anomalies.length} anomalies trouvées`);

      const anomalyMap = new Map<string, { severity: string; count: number }>();
      for (const anomaly of anomalies) {
        const severity = anomaly.severity || 'low';
        if (!anomalyMap.has(severity)) {
          anomalyMap.set(severity, { severity, count: 0 });
        }
        anomalyMap.get(severity)!.count += 1;
      }

      const anomaliesResult = Array.from(anomalyMap.values());

      logger.info(`✅ Statistiques des anomalies calculées:`, anomaliesResult);

      const result = {
        overall,
        byCategory,
        anomalies: anomaliesResult,
      };

      logger.info(`✅ RÉSULTAT FINAL:`, JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      logger.error('❌ Erreur récupération statistiques:', error);
      logger.error('Stack:', (error as any)?.stack);
      throw error;
    }
  }

  /**
   * Lance la détection d'anomalies en arrière-plan
   */
  private async detectAnomaliesAsync(tenantId: string) {
    try {
      // Non-bloquant avec setTimeout pour ne pas attendre
      setTimeout(async () => {
        await ExpenseAnomalyDetectionService.runFullDetection(tenantId);
      }, 1000);
    } catch (error) {
      logger.error('Erreur détection anomalies async:', error);
    }
  }
}

export default new ExpenseService();
