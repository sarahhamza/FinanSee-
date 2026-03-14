import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from '../services/expense.service';
import { ExpenseStatus } from '../models/expense.model';

export class ExpenseController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const result = await ExpenseService.getAll(userId, tenantId as string, {
        categoryId: req.query.categoryId as string,
        status: req.query.status as ExpenseStatus,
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
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const expense = await ExpenseService.getById(userId, req.params.id, tenantId as string);
      return res.json(expense);
    } catch (error: any) {
      if (error.message === 'Expense not found') return res.status(404).json({ error: error.message });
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
      if (!data.description || !data.amount || !data.totalAmount || !data.date) {
        return res.status(400).json({ error: 'Missing required fields: description, amount, totalAmount, date' });
      }
      const expense = await ExpenseService.create(tenantId, userId, data);
      return res.status(201).json(expense);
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
      const expense = await ExpenseService.update(userId, req.params.id, tenantId, data);
      return res.json(expense);
    } catch (error: any) {
      if (error.message === 'Expense not found') return res.status(404).json({ error: error.message });
      if (error.message === 'Access denied' || error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, status } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId || !status) return res.status(400).json({ error: 'Missing tenantId or status' });
      const validStatuses: ExpenseStatus[] = ['pending', 'validated', 'rejected'];
      if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });
      const expense = await ExpenseService.updateStatus(userId, req.params.id, tenantId, status);
      return res.json(expense);
    } catch (error: any) {
      if (error.message === 'Expense not found') return res.status(404).json({ error: error.message });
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
      await ExpenseService.delete(userId, req.params.id, tenantId as string);
      return res.status(204).send();
    } catch (error: any) {
      if (error.message === 'Expense not found') return res.status(404).json({ error: error.message });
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
      const stats = await ExpenseService.getStats(userId, tenantId as string);
      return res.json(stats);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async getByCategory(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const data = await ExpenseService.getByCategory(userId, tenantId as string);
      return res.json(data);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async getCategories(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId } = req.query;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      const categories = await ExpenseService.getCategories(userId, tenantId as string);
      return res.json(categories);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }

  static async createCategory(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const userId = req.user?.userId;
      const { tenantId, ...data } = req.body;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      if (!tenantId) return res.status(400).json({ error: 'Missing tenantId' });
      if (!data.name) return res.status(400).json({ error: 'Category name is required' });
      const category = await ExpenseService.createCategory(userId, tenantId, data);
      return res.status(201).json(category);
    } catch (error) {
      if ((error as Error).message === 'Access denied' || (error as Error).message === 'Insufficient permissions') {
        return res.status(403).json({ error: (error as Error).message });
      }
      return next(error);
    }
  }
}
