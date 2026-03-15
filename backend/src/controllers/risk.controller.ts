import { Request, Response, NextFunction } from 'express';
import { literal } from 'sequelize';
import { RiskEngineService } from '../services/risk-engine.service';
import { RiskAlert } from '../models/risk-alert.model';

export class RiskController {
  /** POST /api/risk/analyze?tenantId=xxx — trigger full analysis */
  static async runAnalysis(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const tenantId = (req.body.tenantId || req.query.tenantId) as string;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId);
      const alerts = await RiskEngineService.runFullAnalysis(tenantId);
      return res.json({ analyzed: true, newAlerts: alerts.length, alerts });
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** GET /api/risk/score?tenantId=xxx */
  static async getRiskScore(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const tenantId = req.query.tenantId as string;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId);
      const score = await RiskEngineService.getRiskScore(tenantId as string);
      return res.json(score);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** GET /api/risk/alerts?tenantId=xxx */
  static async getAlerts(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const tenantId = req.query.tenantId as string;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId);
      const alerts = await RiskAlert.findAll({
        where: { tenantId, isDismissed: false },
        order: [
          [literal("CASE severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END"), 'ASC'],
          ['detectedAt', 'DESC'],
        ],
      });
      return res.json(alerts);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** PATCH /api/risk/alerts/:id/read */
  static async markRead(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId } = req.body;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId);
      const alert = await RiskAlert.findOne({ where: { id: req.params.id, tenantId } });
      if (!alert) return res.status(404).json({ error: 'Alert not found' });
      await alert.update({ isRead: true });
      return res.json(alert);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** PATCH /api/risk/alerts/:id/dismiss */
  static async dismissAlert(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId } = req.body;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId);
      const alert = await RiskAlert.findOne({ where: { id: req.params.id, tenantId } });
      if (!alert) return res.status(404).json({ error: 'Alert not found' });
      await alert.update({ isDismissed: true });
      return res.status(204).send();
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** GET /api/risk/kpis?tenantId=xxx */
  static async getKPIs(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId } = req.query;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId as string);
      const kpis = await RiskEngineService.getFinancialKPIs(tenantId as string);
      return res.json(kpis);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  /** GET /api/risk/trend?tenantId=xxx */
  static async getMonthlyTrend(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId } = req.query;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await RiskEngineService.ensureAccess(userId, tenantId as string);
      const trend = await RiskEngineService.getMonthlyTrend(tenantId as string);
      return res.json(trend);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }
}
