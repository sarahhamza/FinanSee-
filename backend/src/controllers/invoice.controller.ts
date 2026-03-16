import { Request, Response, NextFunction } from 'express';
import { InvoiceService } from '../services/invoice.service';
import { InvoiceStatus } from '../models/invoice.model';

export class InvoiceController {
  static async getAnomalies(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });

      const analysis = await InvoiceService.getAnomalyInsights(tenantId as string, userId, {
        thresholdMultiplier: req.query.thresholdMultiplier ? Number(req.query.thresholdMultiplier) : undefined,
        minHistory: req.query.minHistory ? Number(req.query.minHistory) : undefined,
        lookbackInvoices: req.query.lookbackInvoices ? Number(req.query.lookbackInvoices) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
      });

      return res.json(analysis);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async runAnomalyAnalysis(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, thresholdMultiplier, minHistory, lookbackInvoices } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });

      const result = await InvoiceService.runInvoiceAnomalyAnalysis(tenantId, userId, {
        thresholdMultiplier: thresholdMultiplier ? Number(thresholdMultiplier) : undefined,
        minHistory: minHistory ? Number(minHistory) : undefined,
        lookbackInvoices: lookbackInvoices ? Number(lookbackInvoices) : undefined,
      });

      return res.json(result);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const result = await InvoiceService.getAll(userId, tenantId as string, {
        status: req.query.status as InvoiceStatus,
        clientId: req.query.clientId as string,
        from: req.query.from as string,
        to: req.query.to as string,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      });
      return res.json(result);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId } = req.query;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const invoice = await InvoiceService.getById(req.params.id, tenantId as string, userId);
      return res.json(invoice);
    } catch (error: any) {
      if (error.message === 'Invoice not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      const { tenantId, ...data } = req.body;
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      if (!data.clientId || !data.issueDate || !data.dueDate || !data.items?.length) {
        return res.status(400).json({ error: 'Missing required fields: clientId, issueDate, dueDate, items' });
      }
      const result = await InvoiceService.create(tenantId, userId, data);
      return res.status(201).json(result);
    } catch (error: any) {
      if (error.message === 'Client not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { tenantId, status, ...data } = req.body;
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId || !status) return res.status(400).json({ error: 'Missing tenantId or status' });
      const validStatuses: InvoiceStatus[] = ['draft', 'sent', 'pending', 'paid', 'overdue', 'cancelled', 'partial'];
      if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });
      const invoice = await InvoiceService.updateStatus(req.params.id, tenantId, userId, status, data);
      return res.json(invoice);
    } catch (error: any) {
      if (error.message === 'Invoice not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      await InvoiceService.delete(req.params.id, tenantId as string, userId);
      return res.status(204).send();
    } catch (error: any) {
      if (error.message === 'Invoice not found') return res.status(404).json({ error: error.message });
      if (error.message.includes('Only draft')) return res.status(409).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async getStats(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const stats = await InvoiceService.getStats(tenantId as string, userId);
      return res.json(stats);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async downloadPdf(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });

      const pdfBuffer = await InvoiceService.generatePdfBuffer(req.params.id, tenantId as string, userId);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${req.params.id}.pdf"`);
      return res.send(pdfBuffer);
    } catch (error: any) {
      if (error.message === 'Invoice not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async sendEmail(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, email } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });

      const result = await InvoiceService.sendInvoiceEmail(req.params.id, tenantId, userId, email);
      return res.json(result);
    } catch (error: any) {
      if (error.message === 'Invoice not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Client email is missing') return res.status(400).json({ error: error.message });
      if (error.message === 'Email service not configured') return res.status(503).json({ error: error.message });
      if (error.message?.startsWith('Failed to send')) return res.status(502).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }
}
