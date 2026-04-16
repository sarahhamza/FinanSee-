import { Request, Response } from 'express';
import ExpenseService from '../services/expense.service';
import ExpenseAnomalyDetectionService from '../services/expense-anomaly-detection.service';
import { logger } from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      userId?: string;
    }
  }
}

class ExpenseController {
  /**
   * Créer une nouvelle dépense
   */
  async createExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { categoryId, supplierId, supplierName, amountHT, vatRate, expenseDate, description, reference, notes } =
        req.body;

      // Validation
      if (!categoryId || !supplierName || !amountHT || !expenseDate) {
        res.status(400).json({
          message: 'Champs obligatoires manquants: categoryId, supplierName, amountHT, expenseDate',
        });
        return;
      }

      if (amountHT <= 0) {
        res.status(400).json({ message: 'Le montant doit être positif' });
        return;
      }

      const expense = await ExpenseService.createExpense(tenantId, userId, {
        categoryId,
        supplierId,
        supplierName,
        amountHT,
        vatRate: vatRate || 20,
        expenseDate: new Date(expenseDate),
        description,
        reference,
        notes,
      });

      res.status(201).json({
        message: 'Dépense créée avec succès',
        expense,
      });
    } catch (error) {
      logger.error('Erreur création dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère une dépense
   */
  async getExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { expenseId } = req.params;

      const expense = await ExpenseService.getExpenseById(expenseId, tenantId);
      res.json(expense);
    } catch (error) {
      logger.error('Erreur récupération dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère les dépenses du tenant
   */
  async getExpenses(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const {
        categoryId,
        supplierId,
        status,
        hasAnomaly,
        startDate,
        endDate,
        search,
        limit = 50,
        offset = 0,
      } = req.query;

      const filters: any = {};
      if (categoryId) filters.categoryId = categoryId;
      if (supplierId) filters.supplierId = supplierId;
      if (status) filters.status = status;
      if (hasAnomaly) filters.hasAnomaly = hasAnomaly === 'true';
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      if (search) filters.search = search as string;

      const result = await ExpenseService.getTenantExpenses(
        tenantId,
        filters,
        {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        }
      );

      res.json(result);
    } catch (error) {
      logger.error('Erreur récupération dépenses:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Met à jour une dépense
   */
  async updateExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { expenseId } = req.params;
      const data = req.body;

      const expense = await ExpenseService.updateExpense(expenseId, tenantId, data, userId);

      res.json({
        message: 'Dépense mise à jour',
        expense,
      });
    } catch (error) {
      logger.error('Erreur mise à jour dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Valide une dépense
   */
  async validateExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { expenseId } = req.params;
      const { notes } = req.body;

      const expense = await ExpenseService.validateExpense(expenseId, tenantId, userId, notes);

      res.json({
        message: 'Dépense validée',
        expense,
      });
    } catch (error) {
      logger.error('Erreur validation dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Rejette une dépense
   */
  async rejectExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { expenseId } = req.params;
      const { reason } = req.body;

      if (!reason) {
        res.status(400).json({ message: 'Raison du rejet obligatoire' });
        return;
      }

      const expense = await ExpenseService.rejectExpense(expenseId, tenantId, reason);

      res.json({
        message: 'Dépense rejetée',
        expense,
      });
    } catch (error) {
      logger.error('Erreur rejet dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Supprime une dépense
   */
  async deleteExpense(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { expenseId } = req.params;

      await ExpenseService.deleteExpense(expenseId, tenantId);

      res.json({ message: 'Dépense supprimée' });
    } catch (error) {
      logger.error('Erreur suppression dépense:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère les anomalies du tenant
   */
  async getAnomalies(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { type, severity, status, startDate, endDate, limit = 50, offset = 0 } = req.query;

      const filters: any = {};
      if (type) filters.type = type;
      if (severity) filters.severity = severity;
      if (status) filters.status = status;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const result = await ExpenseService.getTenantAnomalies(
        tenantId,
        filters,
        {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        }
      );

      res.json(result);
    } catch (error) {
      logger.error('Erreur récupération anomalies:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Marque une anomalie comme faux positif
   */
  async markAnomalyAsFalsePositive(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId, userId } = req as any;
      const { anomalyId, expenseId } = req.params;
      const { comment } = req.body;

      const anomaly = await ExpenseService.markAnomalyAsFalsePositive(
        anomalyId,
        expenseId,
        tenantId,
        userId,
        comment
      );

      res.json({
        message: 'Anomalie marquée comme faux positif',
        anomaly,
      });
    } catch (error) {
      logger.error('Erreur faux positif:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }

  /**
   * Récupère les statistiques des dépenses
   */
  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;
      const { startDate, endDate } = req.query;

      logger.info(`📊 Demande statistiques pour tenant: ${tenantId}`);

      if (!tenantId) {
        logger.error('❌ TenantId manquant');
        res.status(400).json({ message: 'TenantId manquant' });
        return;
      }

      const stats = await ExpenseService.getExpenseStatistics(
        tenantId,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
      );

      logger.info(`✅ Statistiques retournées:`, stats);
      res.json(stats);
    } catch (error: any) {
      logger.error('❌ Erreur statistiques:', error);
      logger.error('Stack:', error.stack);
      res.status(500).json({ 
        message: 'Erreur serveur',
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  /**
   * Lance la détection d'anomalies manuellement
   */
  async runAnomalyDetection(req: Request, res: Response): Promise<void> {
    try {
      const { tenantId } = req as any;

      const anomalies = await ExpenseAnomalyDetectionService.runFullDetection(tenantId);

      res.json({
        message: `Détection complète: ${anomalies.length} anomalies trouvées`,
        count: anomalies.length,
        anomalies,
      });
    } catch (error) {
      logger.error('Erreur détection anomalies:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }
}

export default new ExpenseController();
