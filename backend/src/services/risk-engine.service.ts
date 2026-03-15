import { Op } from 'sequelize';
import { Invoice } from '../models/invoice.model';
import { Client } from '../models/client.model';
import { RiskAlert, RiskSeverity } from '../models/risk-alert.model';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import { TenantAccessService } from './tenant-access.service';

/**
 * FinanSee AI â€” Rule-based Risk Detection Engine
 *
 * Analyses invoices, expenses, and client data to detect:
 *  1. Overdue invoices and high payment-delay rates
 *  2. Cash-flow stress (receivables vs average monthly expenses)
 *  3. Expense anomalies via Z-score (requires â‰¥5 data points per category)
 *  4. Low / negative profitability over the last 90 days
 */
export class RiskEngineService {
  /** Run all detectors for a tenant and return newly created alerts */
  static async runFullAnalysis(tenantId: string): Promise<RiskAlert[]> {
    const newAlerts: RiskAlert[] = [];
    try {
      // Expire stale alerts
      await RiskAlert.update(
        { isDismissed: true },
        { where: { tenantId, expiresAt: { [Op.lt]: new Date() } } }
      );

      const [overdueAlerts, cashFlowAlerts, expenseAnomalies, profitabilityAlerts] = await Promise.all([
        this.detectOverdueInvoices(tenantId),
        this.analyzeCashFlow(tenantId),
        this.detectExpenseAnomalies(tenantId),
        this.analyzeProfitability(tenantId),
      ]);

      newAlerts.push(...overdueAlerts, ...cashFlowAlerts, ...expenseAnomalies, ...profitabilityAlerts);
    } catch (err) {
      logger.error('Risk engine error:', err);
    }
    return newAlerts;
  }

  static async ensureAccess(userId: string, tenantId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['view_dashboard', 'view_reports', 'view_financial', 'view_all', 'manage_tenant']);
  }

  /** Detect overdue invoices and flag when the overall overdue rate is high */
  static async detectOverdueInvoices(tenantId: string): Promise<RiskAlert[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const alerts: RiskAlert[] = [];

    const overdueInvoices = await Invoice.findAll({
      where: {
        tenantId,
        status: { [Op.in]: ['sent', 'pending', 'overdue'] },
        dueDate: { [Op.lt]: today },
      },
      include: [{ model: Client, as: 'client', attributes: ['id', 'name'] }],
    });

    for (const inv of overdueInvoices) {
      const daysOverdue = Math.floor(
        (today.getTime() - new Date(inv.dueDate).getTime()) / 86400000
      );
      const severity: RiskSeverity =
        daysOverdue > 60 ? 'critical' : daysOverdue > 30 ? 'high' : daysOverdue > 14 ? 'medium' : 'low';

      const existingAlert = await RiskAlert.findOne({
        where: { tenantId, type: 'OVERDUE_INVOICE', entityId: inv.id, isDismissed: false },
      });

      if (!existingAlert) {
        const clientName = (inv as any).client?.name ?? 'Client inconnu';
        const alert = await RiskAlert.create({
          tenantId,
          type: 'OVERDUE_INVOICE',
          severity,
          title: `Facture en retard : ${inv.invoiceNumber}`,
          message: `La facture ${inv.invoiceNumber} (${Number(inv.total).toFixed(2)} â‚¬) pour ${clientName} est en retard de ${daysOverdue} jour(s).`,
          entityType: 'invoice',
          entityId: inv.id,
          metadata: {
            daysOverdue,
            amount: inv.total,
            clientName,
            invoiceNumber: inv.invoiceNumber,
          },
          detectedAt: new Date(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        alerts.push(alert);
        if (inv.status !== 'overdue') await inv.update({ status: 'overdue' });
      }
    }

    // Flag high overdue rate (> 30 % of open invoices)
    const totalOpen = await Invoice.count({
      where: { tenantId, status: { [Op.in]: ['sent', 'pending', 'overdue', 'partial'] } },
    });
    const overdueCount = overdueInvoices.length;

    if (totalOpen > 0 && overdueCount / totalOpen > 0.3) {
      const existing = await RiskAlert.findOne({
        where: {
          tenantId,
          type: 'PAYMENT_DELAY',
          isDismissed: false,
          expiresAt: { [Op.gt]: new Date() },
        },
      });
      if (!existing) {
        const alert = await RiskAlert.create({
          tenantId,
          type: 'PAYMENT_DELAY',
          severity: 'high',
          title: 'Taux de retard de paiement Ã©levÃ©',
          message: `${overdueCount} sur ${totalOpen} factures ouvertes (${Math.round((overdueCount / totalOpen) * 100)} %) sont en retard. Risque de liquiditÃ©.`,
          entityType: 'general',
          metadata: { overdueCount, totalOpen, rate: overdueCount / totalOpen },
          detectedAt: new Date(),
          expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        });
        alerts.push(alert);
      }
    }

    return alerts;
  }

  /** Compare pending receivables against 3-month average monthly expenses */
  static async analyzeCashFlow(tenantId: string): Promise<RiskAlert[]> {
    const alerts: RiskAlert[] = [];
    const threeMonthsAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    const [receivable] = await sequelize.query(
      `SELECT COALESCE(SUM(total - paid_amount), 0) AS amount
       FROM invoices
       WHERE tenant_id = :tenantId AND deleted_at IS NULL
         AND status IN ('sent','pending','overdue','partial')`,
      { replacements: { tenantId }, type: 'SELECT' as any }
    );

    const [expensesAvg] = await sequelize.query(
      `SELECT COALESCE(SUM(total_amount) / 3.0, 0) AS monthly_avg
       FROM expenses
       WHERE tenant_id = :tenantId AND deleted_at IS NULL
         AND status = 'validated' AND date >= :from`,
      { replacements: { tenantId, from: threeMonthsAgo }, type: 'SELECT' as any }
    );

    const receivableAmount = Number((receivable as any)?.amount ?? 0);
    const monthlyExpenses = Number((expensesAvg as any)?.monthly_avg ?? 0);

    if (monthlyExpenses > 0 && receivableAmount < monthlyExpenses * 0.5) {
      const existing = await RiskAlert.findOne({
        where: {
          tenantId,
          type: 'CASH_FLOW',
          isDismissed: false,
          expiresAt: { [Op.gt]: new Date() },
        },
      });
      if (!existing) {
        const severity: RiskSeverity =
          receivableAmount < monthlyExpenses * 0.2
            ? 'critical'
            : receivableAmount < monthlyExpenses * 0.3
            ? 'high'
            : 'medium';
        const alert = await RiskAlert.create({
          tenantId,
          type: 'CASH_FLOW',
          severity,
          title: 'Risque de tension de trÃ©sorerie',
          message: `Encaissements attendus : ${receivableAmount.toFixed(0)} â‚¬ â€” soit moins de 50 % des dÃ©penses mensuelles moyennes (${monthlyExpenses.toFixed(0)} â‚¬). Tension de trÃ©sorerie dÃ©tectÃ©e.`,
          entityType: 'general',
          metadata: { receivableAmount, monthlyExpenses, ratio: receivableAmount / monthlyExpenses },
          detectedAt: new Date(),
          expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        });
        alerts.push(alert);
      }
    }

    return alerts;
  }

  /**
   * Detect expense anomalies using Z-score (per category).
   * Requires at least 5 historical data points per category.
   */
  static async detectExpenseAnomalies(tenantId: string): Promise<RiskAlert[]> {
    const alerts: RiskAlert[] = [];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const anomalies = (await sequelize.query(
      `WITH category_stats AS (
        SELECT
          category_id,
          AVG(total_amount) AS avg_amount,
          STDDEV(total_amount) AS std_amount,
          COUNT(*) AS cnt
        FROM expenses
        WHERE tenant_id = :tenantId AND deleted_at IS NULL AND status != 'rejected'
        GROUP BY category_id
        HAVING COUNT(*) >= 5
      )
      SELECT
        e.id, e.description, e.total_amount, e.date, e.vendor,
        cs.avg_amount, cs.std_amount,
        ABS(e.total_amount - cs.avg_amount) / NULLIF(cs.std_amount, 0) AS z_score
      FROM expenses e
      JOIN category_stats cs ON e.category_id = cs.category_id
      WHERE e.tenant_id = :tenantId AND e.deleted_at IS NULL
        AND e.date >= :from
        AND ABS(e.total_amount - cs.avg_amount) / NULLIF(cs.std_amount, 0) > 2`,
      { replacements: { tenantId, from: thirtyDaysAgo }, type: 'SELECT' as any }
    )) as any[];

    for (const anomaly of anomalies) {
      const existing = await RiskAlert.findOne({
        where: { tenantId, type: 'EXPENSE_ANOMALY', entityId: anomaly.id, isDismissed: false },
      });
      if (!existing) {
        const zScore = Number(anomaly.z_score);
        const severity: RiskSeverity = zScore > 3.5 ? 'high' : zScore > 3 ? 'medium' : 'low';
        const alert = await RiskAlert.create({
          tenantId,
          type: 'EXPENSE_ANOMALY',
          severity,
          title: 'DÃ©pense anormale dÃ©tectÃ©e',
          message: `DÃ©pense Â« ${anomaly.description} Â» (${Number(anomaly.total_amount).toFixed(2)} â‚¬) dÃ©passe de ${zScore.toFixed(1)}Ïƒ la moyenne habituelle (~${Number(anomaly.avg_amount).toFixed(0)} â‚¬).`,
          entityType: 'expense',
          entityId: anomaly.id,
          metadata: {
            amount: anomaly.total_amount,
            avgAmount: anomaly.avg_amount,
            zScore,
            vendor: anomaly.vendor,
          },
          detectedAt: new Date(),
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        });
        alerts.push(alert);
      }
    }

    return alerts;
  }

  /** Analyse net profit margin over the last 90 days */
  static async analyzeProfitability(tenantId: string): Promise<RiskAlert[]> {
    const alerts: RiskAlert[] = [];
    const threeMonthsAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    const [revenue] = await sequelize.query(
      `SELECT COALESCE(SUM(total), 0) AS amount
       FROM invoices
       WHERE tenant_id = :tenantId AND deleted_at IS NULL AND status = 'paid' AND paid_at >= :from`,
      { replacements: { tenantId, from: threeMonthsAgo }, type: 'SELECT' as any }
    );

    const [expenses] = await sequelize.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS amount
       FROM expenses
       WHERE tenant_id = :tenantId AND deleted_at IS NULL AND status = 'validated' AND date >= :from`,
      { replacements: { tenantId, from: threeMonthsAgo }, type: 'SELECT' as any }
    );

    const revenueAmount = Number((revenue as any)?.amount ?? 0);
    const expensesAmount = Number((expenses as any)?.amount ?? 0);

    if (revenueAmount > 0 && expensesAmount > 0) {
      const margin = (revenueAmount - expensesAmount) / revenueAmount;
      if (margin < 0.1) {
        const existing = await RiskAlert.findOne({
          where: {
            tenantId,
            type: 'PROFITABILITY',
            isDismissed: false,
            expiresAt: { [Op.gt]: new Date() },
          },
        });
        if (!existing) {
          const severity: RiskSeverity = margin < 0 ? 'critical' : margin < 0.05 ? 'high' : 'medium';
          const alert = await RiskAlert.create({
            tenantId,
            type: 'PROFITABILITY',
            severity,
            title: margin < 0 ? 'ActivitÃ© dÃ©ficitaire !' : 'Marge bÃ©nÃ©ficiaire faible',
            message: `Sur les 90 derniers jours â€” Revenus : ${revenueAmount.toFixed(0)} â‚¬, DÃ©penses : ${expensesAmount.toFixed(0)} â‚¬. Marge nette : ${(margin * 100).toFixed(1)} %.`,
            entityType: 'general',
            metadata: { revenue: revenueAmount, expenses: expensesAmount, profitMargin: margin },
            detectedAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          });
          alerts.push(alert);
        }
      }
    }

    return alerts;
  }

  /** Compute a 0â€“100 risk score from active (non-dismissed) alerts */
  static async getRiskScore(tenantId: string) {
    const activeAlerts = await RiskAlert.findAll({
      where: { tenantId, isDismissed: false },
    });

    const weights: Record<string, number> = { critical: 30, high: 20, medium: 10, low: 5 };
    const score = Math.min(
      activeAlerts.reduce((acc, a) => acc + (weights[a.severity] ?? 0), 0),
      100
    );
    const level =
      score >= 70 ? 'CRITIQUE' : score >= 50 ? 'Ã‰LEVÃ‰' : score >= 25 ? 'MODÃ‰RÃ‰' : score > 0 ? 'FAIBLE' : 'SAIN';

    return {
      score,
      level,
      details: {
        total: activeAlerts.length,
        critical: activeAlerts.filter((a) => a.severity === 'critical').length,
        high: activeAlerts.filter((a) => a.severity === 'high').length,
        medium: activeAlerts.filter((a) => a.severity === 'medium').length,
        low: activeAlerts.filter((a) => a.severity === 'low').length,
      },
    };
  }

  /** Consolidated financial KPIs for the risk dashboard */
  static async getFinancialKPIs(tenantId: string) {
    const currentMonthStart = new Date();
    currentMonthStart.setDate(1);
    currentMonthStart.setHours(0, 0, 0, 0);
    const lastMonthStart = new Date(currentMonthStart.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [invoiceStats] = await sequelize.query(
      `SELECT
        COALESCE(SUM(total) FILTER (WHERE status = 'paid' AND paid_at >= :currentMonth), 0) AS revenue_this_month,
        COALESCE(SUM(total) FILTER (WHERE status = 'paid' AND paid_at >= :lastMonth AND paid_at < :currentMonth), 0) AS revenue_last_month,
        COALESCE(SUM(total - paid_amount) FILTER (WHERE status = 'overdue'), 0) AS overdue_amount,
        COALESCE(SUM(total - paid_amount) FILTER (WHERE status IN ('sent','pending','partial')), 0) AS upcoming_receivables,
        COUNT(*) FILTER (WHERE status = 'overdue') AS overdue_count
       FROM invoices
       WHERE tenant_id = :tenantId AND deleted_at IS NULL`,
      {
        replacements: { tenantId, currentMonth: currentMonthStart, lastMonth: lastMonthStart },
        type: 'SELECT' as any,
      }
    );

    const [expenseStats] = await sequelize.query(
      `SELECT
        COALESCE(SUM(total_amount) FILTER (WHERE status = 'validated' AND date >= :currentMonth), 0) AS expenses_this_month,
        COALESCE(SUM(total_amount) FILTER (WHERE status = 'validated' AND date >= :lastMonth AND date < :currentMonth), 0) AS expenses_last_month
       FROM expenses
       WHERE tenant_id = :tenantId AND deleted_at IS NULL`,
      {
        replacements: { tenantId, currentMonth: currentMonthStart, lastMonth: lastMonthStart },
        type: 'SELECT' as any,
      }
    );

    return { ...(invoiceStats as any), ...(expenseStats as any) };
  }

  /** Monthly revenue & expenses trend for the last 6 months */
  static async getMonthlyTrend(tenantId: string) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    sixMonthsAgo.setDate(1);

    const [revenue] = (await sequelize.query(
      `SELECT
        TO_CHAR(DATE_TRUNC('month', paid_at), 'YYYY-MM') AS month,
        COALESCE(SUM(total), 0) AS amount
       FROM invoices
       WHERE tenant_id = :tenantId AND deleted_at IS NULL AND status = 'paid' AND paid_at >= :from
       GROUP BY 1 ORDER BY 1`,
      { replacements: { tenantId, from: sixMonthsAgo }, type: 'SELECT' as any }
    )) as any;

    const [expenses] = (await sequelize.query(
      `SELECT
        TO_CHAR(DATE_TRUNC('month', date), 'YYYY-MM') AS month,
        COALESCE(SUM(total_amount), 0) AS amount
       FROM expenses
       WHERE tenant_id = :tenantId AND deleted_at IS NULL AND status = 'validated' AND date >= :from
       GROUP BY 1 ORDER BY 1`,
      { replacements: { tenantId, from: sixMonthsAgo }, type: 'SELECT' as any }
    )) as any;

    return { revenue, expenses };
  }
}

