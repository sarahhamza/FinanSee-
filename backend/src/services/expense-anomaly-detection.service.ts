import { Expense, ExpenseCategory, ExpenseAnomaly } from '../models';
import { Op } from 'sequelize';
import { logger } from '../utils/logger';

interface StatisticalMetrics {
  mean: number;
  stdDev: number;
  mad: number;  // Median Absolute Deviation
  min: number;
  max: number;
  q1: number;  // First quartile
  q3: number;  // Third quartile
}

class ExpenseAnomalyDetectionService {
  /**
   * Calcule les statistiques d'un ensemble de nombres
   */
  private static calculateMetrics(values: number[]): StatisticalMetrics {
    if (values.length === 0) {
      return { mean: 0, stdDev: 0, mad: 0, min: 0, max: 0, q1: 0, q3: 0 };
    }

    // Moyenne
    const mean = values.reduce((a, b) => a + b, 0) / values.length;

    // Écart-type
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    // Déviation Absolue Médiane
    const deviations = values.map(val => Math.abs(val - mean)).sort((a, b) => a - b);
    const mad = deviations[Math.floor(deviations.length / 2)];

    // Min/Max
    const min = Math.min(...values);
    const max = Math.max(...values);

    // Quartiles
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length / 4)];
    const q3 = sorted[Math.floor((sorted.length * 3) / 4)];

    return { mean, stdDev, mad, min, max, q1, q3 };
  }

  /**
   * Score de normalité Z-score (détecte les outliers)
   */
  private static calculateZScore(value: number, mean: number, stdDev: number): number {
    if (stdDev === 0) return 0;
    return Math.abs((value - mean) / stdDev);
  }

  /**
   * Score de normalité par MAD (plus robuste aux extrêmes)
   */
  private static calculateModifiedZScore(value: number, median: number, mad: number): number {
    if (mad === 0) return 0;
    const constant = 0.6745; // Constant pour distribution normale
    return Math.abs((value - median) / (constant * mad));
  }

  /**
   * Détecte les anomalies par FOURNISSEUR
   * Identifie les montants inhabituels pour un fournisseur spécifique
   */
  async detectSupplierOutliers(tenantId: string, days: number = 90) {
    try {
      logger.info(`🔍 Détection anomalies fournisseur pour tenant ${tenantId}`);

      // Récupère les dépenses du dernier période
      const recentExpenses = await Expense.findAll({
        where: {
          tenantId,
          isFalsePositive: false,
          expenseDate: {
            [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
          },
        },
        attributes: ['id', 'supplierId', 'supplierName', 'amount', 'expenseDate', 'categoryId'],
        raw: true,
      });

      // Grouper par fournisseur
      const supplierMap = new Map<string, number[]>();

      for (const expense of recentExpenses) {
        const key = expense.supplierId || expense.supplierName;
        if (!supplierMap.has(key)) {
          supplierMap.set(key, []);
        }
        supplierMap.get(key)!.push(parseFloat(expense.amount as any));
      }

      // Analyser chaque fournisseur
      const anomalies = [];

      for (const [supplierId, amounts] of supplierMap.entries()) {
        // Besoin d'au moins 3 transactions
        if (amounts.length < 3) continue;

        const metrics = ExpenseAnomalyDetectionService.calculateMetrics(amounts);
        const recentExpense = recentExpenses.filter(
          e => (e.supplierId || e.supplierName) === supplierId
        )[recentExpenses.length - 1];

        // Score de déviation
        const zScore = ExpenseAnomalyDetectionService.calculateZScore(
          recentExpense.amount,
          metrics.mean,
          metrics.stdDev
        );
        const madScore = ExpenseAnomalyDetectionService.calculateModifiedZScore(
          recentExpense.amount,
          metrics.q1 + (metrics.q3 - metrics.q1) / 2,
          metrics.mad
        );

        // Anomalie si Z-score > 2.5 OU MAD score > 3.5
        const isAnomaly = zScore > 2.5 || madScore > 3.5;

        if (isAnomaly) {
          const deviation = ((recentExpense.amount - metrics.mean) / metrics.mean) * 100;
          const severity: 'low' | 'medium' | 'high' = Math.abs(deviation) > 50 ? 'high' : Math.abs(deviation) > 30 ? 'medium' : 'low';
          const score = Math.min(1.0, Math.max(zScore, madScore) / 5);

          anomalies.push({
            expenseId: recentExpense.id,
            type: 'supplier_outlier' as const,
            severity,
            score,
            description: `Montant inhabituel pour ${recentExpense.supplierName}: ${recentExpense.amount}€ vs moyenne ${metrics.mean.toFixed(2)}€`,
            details: {
              amount: recentExpense.amount,
              mean: metrics.mean,
              stdDev: metrics.stdDev,
              deviation: deviation.toFixed(2),
              transactionCount: amounts.length,
              zScore: zScore.toFixed(2),
              madScore: madScore.toFixed(2),
            },
            supplierId: supplierId,
          });
        }
      }

      return anomalies;
    } catch (error) {
      logger.error('Erreur détection anomalies fournisseur:', error);
      throw error;
    }
  }

  /**
   * Détecte les anomalies par CATÉGORIE
   * Identifie les montants inhabituels dans une catégorie
   */
  async detectCategoryOutliers(tenantId: string, days: number = 90) {
    try {
      logger.info(`🔍 Détection anomalies catégorie pour tenant ${tenantId}`);

      const recentExpenses = await Expense.findAll({
        where: {
          tenantId,
          isFalsePositive: false,
          expenseDate: {
            [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
          },
        },
        attributes: ['id', 'categoryId', 'amount', 'expenseDate'],
        include: [
          {
            model: ExpenseCategory,
            as: 'category',
            attributes: ['id', 'name'],
          },
        ],
      });

      // Grouper par catégorie
      const categoryMap = new Map<string, { amount: number; expenseId: string; categoryName: string }[]>();

      for (const expense of recentExpenses) {
        const categoryId = expense.categoryId;
        const categoryName = (expense as any).category?.name || 'Unknown';

        if (!categoryMap.has(categoryId)) {
          categoryMap.set(categoryId, []);
        }
        categoryMap.get(categoryId)!.push({
          amount: Number(expense.amount),
          expenseId: expense.id,
          categoryName,
        });
      }

      const anomalies = [];

      for (const [categoryId, expenses] of categoryMap.entries()) {
        if (expenses.length < 3) continue;

        const amounts = expenses.map(e => e.amount);
        const metrics = ExpenseAnomalyDetectionService.calculateMetrics(amounts);

        // Analyser chaque dépense de la catégorie
        for (const expense of expenses) {
          const zScore = ExpenseAnomalyDetectionService.calculateZScore(
            expense.amount,
            metrics.mean,
            metrics.stdDev
          );

          if (zScore > 2.5) {
            const deviation = ((expense.amount - metrics.mean) / metrics.mean) * 100;
            const severity: 'low' | 'medium' | 'high' = Math.abs(deviation) > 50 ? 'high' : Math.abs(deviation) > 30 ? 'medium' : 'low';
            const score = Math.min(1.0, zScore / 5);

            anomalies.push({
              expenseId: expense.expenseId,
              type: 'category_outlier' as const,
              severity,
              score,
              description: `Montant anormal dans la catégorie ${expense.categoryName}: ${expense.amount}€ vs moyenne ${metrics.mean.toFixed(2)}€`,
              details: {
                amount: expense.amount,
                mean: metrics.mean,
                stdDev: metrics.stdDev,
                deviation: deviation.toFixed(2),
                transactionCount: amounts.length,
                zScore: zScore.toFixed(2),
              },
              categoryId,
            });
          }
        }
      }

      return anomalies;
    } catch (error) {
      logger.error('Erreur détection anomalies catégorie:', error);
      throw error;
    }
  }

  /**
   * Crée les enregistrements d'anomalies en base de données
   */
  async saveAnomalies(
    tenantId: string,
    anomalyData: Array<{
      expenseId: string;
      type: 'supplier_outlier' | 'category_outlier' | 'unusual_timing' | 'duplicate_pattern';
      severity: 'low' | 'medium' | 'high' | 'critical';
      score: number;
      description: string;
      details: any;
      supplierId?: string;
      categoryId?: string;
    }>
  ) {
    try {
      // Supprime les anomalies précédentes pour ces dépenses
      const expenseIds = anomalyData.map(a => a.expenseId);

      await ExpenseAnomaly.destroy({
        where: {
          expenseId: {
            [Op.in]: expenseIds,
          },
        },
      });

      // Crée les nouvelles anomalies
      const createdAnomalies = await ExpenseAnomaly.bulkCreate(
        anomalyData.map(a => ({
          ...a,
          tenantId,
          status: 'flagged' as const,
          detectedAt: new Date(),
        }))
      );

      // Mettre à jour les flags sur les dépenses
      for (const expenseId of expenseIds) {
        const expenseAnomalies = anomalyData.filter(a => a.expenseId === expenseId);
        if (expenseAnomalies.length > 0) {
          const maxScore = Math.max(...expenseAnomalies.map(a => a.score));
          await Expense.update(
            {
              hasAnomaly: true,
              anomalyScore: maxScore,
            },
            { where: { id: expenseId } }
          );
        }
      }

      logger.info(`✅ ${createdAnomalies.length} anomalies détectées et sauvegardées`);
      return createdAnomalies;
    } catch (error) {
      logger.error('Erreur lors de la save des anomalies:', error);
      throw error;
    }
  }

  /**
   * Lance la détection complète d'anomalies pour un tenant
   */
  async runFullDetection(tenantId: string) {
    try {
      const [supplierAnomalies, categoryAnomalies] = await Promise.all([
        this.detectSupplierOutliers(tenantId),
        this.detectCategoryOutliers(tenantId),
      ]);

      // Fusionner les anomalies
      const allAnomalies = [...supplierAnomalies, ...categoryAnomalies];

      // Sauvegarder
      if (allAnomalies.length > 0) {
        await this.saveAnomalies(tenantId, allAnomalies);
      }

      logger.info(`✅ Détection complète: ${allAnomalies.length} anomalies identifiées`);
      return allAnomalies;
    } catch (error) {
      logger.error('Erreur détection complète:', error);
      throw error;
    }
  }
}

export default new ExpenseAnomalyDetectionService();
