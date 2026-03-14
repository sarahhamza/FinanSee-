import { Request, Response, NextFunction } from 'express';
import { ClientService } from '../services/client.service';

export class ClientController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const result = await ClientService.getAll(userId, tenantId as string, {
        search: req.query.search as string,
        isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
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
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const client = await ClientService.getById(userId, req.params.id, tenantId as string);
      return res.json(client);
    } catch (error: any) {
      if (error.message === 'Client not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, ...data } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      if (!data.name) return res.status(400).json({ error: 'Client name is required' });
      const client = await ClientService.create(userId, tenantId, data);
      return res.status(201).json(client);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, ...data } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const client = await ClientService.update(userId, req.params.id, tenantId, data);
      return res.json(client);
    } catch (error: any) {
      if (error.message === 'Client not found') return res.status(404).json({ error: error.message });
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
      await ClientService.delete(userId, req.params.id, tenantId as string);
      return res.status(204).send();
    } catch (error: any) {
      if (error.message === 'Client not found') return res.status(404).json({ error: error.message });
      if (error.message.includes('Cannot delete')) return res.status(409).json({ error: error.message });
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
      const stats = await ClientService.getStats(userId, tenantId as string);
      return res.json(stats);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }
}
