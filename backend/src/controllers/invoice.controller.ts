import { Request, Response } from 'express';
import InvoiceService from '../services/invoice.service';
import { Invoice, Customer, InvoiceDuplicateAlert, InvoiceItem } from '../models';
import { logger } from '../utils/logger';


// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      userId?: string;
    }
  }
}

class InvoiceController {
  /**
   * Get all invoices for tenant
   */
  async getInvoices(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { customerId, status, search, startDate, endDate } = req.query;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const filters: any = {};
      if (customerId) filters.customerId = customerId;
      if (status) filters.status = status;
      if (search) filters.search = search;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const invoices = await InvoiceService.getTenantInvoices(tenantId, filters);
      res.json(invoices);
    } catch (error) {
      logger.error('Error getting invoices:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Get invoice by ID
   */
  async getInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { invoiceId } = req.params;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const invoice = await InvoiceService.getInvoiceById(invoiceId, tenantId);

      if (!invoice) {
        res.status(404).json({ message: 'Invoice not found' });
        return;
      }

      res.json(invoice);
    } catch (error) {
      logger.error('Error getting invoice:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Confirm invoice (change status from draft to confirmed)
   */
  async confirmInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { invoiceId } = req.params;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const invoice = await InvoiceService.confirmInvoice(invoiceId, tenantId, userId);
      res.json(invoice);
    } catch (error: any) {
      logger.error('Error confirming invoice:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be confirmed')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Send invoice by email
   */
  async sendInvoiceEmail(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { invoiceId } = req.params;
      const { subject, message, recipientEmail } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!subject || !message || !recipientEmail) {
        res.status(400).json({ message: 'Subject, message and recipient email are required' });
        return;
      }

      // Fetch invoice with customer details
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
        include: [{ model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }],
      });

      if (!invoice) {
        res.status(404).json({ message: 'Invoice not found' });
        return;
      }

      // Update invoice as sent
      await invoice.update({
        sentAt: new Date(),
        sentBy: userId,
        updatedBy: userId,
      });

      res.json({
        success: true,
        message: 'Invoice sent successfully',
        invoice,
      });
    } catch (error) {
      logger.error('Error sending invoice:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { invoiceId } = req.params;
      const { amountPaid } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (amountPaid === undefined) {
        res.status(400).json({ message: 'Amount paid is required' });
        return;
      }

      const invoice = await InvoiceService.updatePaymentStatus(invoiceId, tenantId, userId, amountPaid);
      res.json(invoice);
    } catch (error: any) {
      logger.error('Error updating payment status:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Create a new invoice with automatic duplicate verification
   */
  async createInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const { customerId, issueDate, dueDate, notes, internalNotes, currency, bankAccountId, items } = req.body;

      // Validate required fields
      if (!customerId || !issueDate || !dueDate || !items || !Array.isArray(items) || items.length === 0) {
        res.status(400).json({
          message: 'Missing required fields: customerId, issueDate, dueDate, items (array)',
        });
        return;
      }

      // Validate items structure
      for (const item of items) {
        if (!item.description || item.quantity === undefined || item.priceHT === undefined || item.vatRate === undefined) {
          res.status(400).json({
            message: 'Each item must have: description, quantity, priceHT, vatRate',
          });
          return;
        }
      }

      const invoice = await InvoiceService.createInvoice(tenantId, userId, {
        customerId,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        notes,
        internalNotes,
        currency: currency || 'EUR',
        bankAccountId,
        items,
      });

      res.status(201).json(invoice);
    } catch (error: any) {
      logger.error('Error creating invoice:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Delete invoice (only draft invoices)
   */
  async deleteInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { invoiceId } = req.params;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
      });

      if (!invoice) {
        res.status(404).json({ message: 'Invoice not found' });
        return;
      }

      if (invoice.status !== 'draft') {
        res.status(400).json({ message: 'Only draft invoices can be deleted' });
        return;
      }

      // Soft delete
      await invoice.destroy();

      res.json({ success: true, message: 'Invoice deleted successfully' });
    } catch (error) {
      logger.error('Error deleting invoice:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Get duplicate alerts for accountant
   */
  async getDuplicateAlerts(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      // Validate and sanitize query parameters
      let sortBy = (req.query.sortBy as string) || 'createdAt';
      let sortOrder = ((req.query.sortOrder as string) || 'DESC').toUpperCase() as 'ASC' | 'DESC';
      const status = (req.query.status as string) || '';
      const alertLevel = (req.query.alertLevel as string) || '';

      // Whitelist allowed sort columns (using model names, Sequelize converts to snake_case)
      const allowedSortColumns = ['created_at', 'similarity_score', 'alert_level', 'status'];
      if (!allowedSortColumns.includes(sortBy)) {
        sortBy = 'created_at';
      }

      // Validate sort order
      if (!['ASC', 'DESC'].includes(sortOrder)) {
        sortOrder = 'DESC';
      }

      const where: any = { tenantId };
      if (status && status !== '') where.status = status;
      if (alertLevel && alertLevel !== '') where.alertLevel = alertLevel;

      const alerts = await InvoiceDuplicateAlert.findAll({
        where,
        order: [[sortBy, sortOrder]],
        include: [
          {
            model: Invoice,
            as: 'originalInvoice',
            attributes: ['id', 'invoiceNumber', 'customerId', 'totalTTC', 'createdAt'],
          },
          {
            model: Invoice,
            as: 'duplicateInvoice',
            attributes: ['id', 'invoiceNumber', 'customerId', 'totalTTC', 'createdAt'],
          },
        ],
      });

      res.json(alerts);
    } catch (error) {
      logger.error('Error fetching duplicate alerts:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Review/resolve a duplicate alert (validate or reject)
   */
  async reviewDuplicateAlert(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { alertId } = req.params;
      const { action, reviewNote } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!action || !['confirmed_duplicate', 'false_positive'].includes(action)) {
        res.status(400).json({
          message: "Action required and must be 'confirmed_duplicate' or 'false_positive'",
        });
        return;
      }

      const alert = await InvoiceDuplicateAlert.findOne({
        where: { id: alertId, tenantId },
      });

      if (!alert) {
        res.status(404).json({ message: 'Alert not found' });
        return;
      }

      // Update alert status
      await alert.update({
        status: 'reviewed',
        reviewedBy: userId,
        reviewedAt: new Date(),
        reviewNote: reviewNote || null,
      });

      // If confirmed duplicate, optionally mark original invoice for review
      if (action === 'confirmed_duplicate') {
        const duplicateInvoice = await Invoice.findByPk((alert as any).duplicateInvoiceId);
        if (duplicateInvoice && duplicateInvoice.status === 'draft') {
          // Mark as cancelled since it's confirmed as a duplicate
          await duplicateInvoice.update({
            status: 'cancelled',
            internalNotes: (duplicateInvoice.internalNotes || '') + `\n[AUTO] Marked as duplicate of ${(alert as any).originalInvoiceId} by ${userId}`,
          });
        }
      }

      res.json({
        success: true,
        message: `Alert marked as ${action}`,
        alert,
      });
    } catch (error) {
      logger.error('Error reviewing alert:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Accept a duplicate invoice (just mark alert as reviewed, invoice already exists)
   * POST /api/invoices/alerts/:alertId/accept
   */
  async acceptDuplicateInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { alertId } = req.params;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const alert = await InvoiceDuplicateAlert.findOne({
        where: { id: alertId, tenantId },
      });

      if (!alert) {
        res.status(404).json({ message: 'Alert not found' });
        return;
      }

      // Get the duplicate invoice
      const duplicateInvoiceId = (alert as any).duplicateInvoiceId;
      let invoice = null;

      if (duplicateInvoiceId && !duplicateInvoiceId.startsWith('pending-')) {
        invoice = await Invoice.findOne({
          where: { id: duplicateInvoiceId, tenantId },
          include: [
            { model: Customer, as: 'customer' },
            { model: InvoiceItem, as: 'invoiceItems' },
          ],
        });
      }

      // Mark alert as reviewed (accepted)
      await alert.update({
        status: 'reviewed',
        reviewedBy: userId,
        reviewedAt: new Date(),
        reviewNote: 'Acceptée par l\'utilisateur - Facture confirmée',
      });

      res.status(201).json({
        success: true,
        message: 'Doublon accepté - Facture confirmée',
        invoice,
        alert: alert.toJSON(),
      });
    } catch (error) {
      logger.error('Error accepting duplicate invoice:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Refuse a duplicate invoice - DELETE it
   * POST /api/invoices/alerts/:alertId/refuse
   */
  async refuseDuplicateInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { alertId } = req.params;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      console.log('[CONTROLLER] 🔍 Searching for alert:', alertId, 'tenantId:', tenantId);

      const alert = await InvoiceDuplicateAlert.findOne({
        where: { id: alertId, tenantId },
      });

      if (!alert) {
        res.status(404).json({ message: 'Alert not found' });
        return;
      }

      // Get the duplicate invoice ID
      const duplicateInvoiceId = (alert as any).duplicateInvoiceId;
      const originalInvoiceId = (alert as any).originalInvoiceId;
      console.log('[CONTROLLER] 🔍 Refusal: Alert ID:', alertId, 'Duplicate Invoice ID:', duplicateInvoiceId, 'Original:', originalInvoiceId);

      // Delete the duplicate invoice if it exists (any status)
      let invoiceDeleted = false;
      if (duplicateInvoiceId && !duplicateInvoiceId.startsWith('pending-')) {
        console.log('[CONTROLLER] 📍 Recherche facture à supprimer:', duplicateInvoiceId);
        
        try {
          // Find invoice first to check its status
          const invoiceToDelete = await Invoice.findOne({
            where: { id: duplicateInvoiceId, tenantId },
          });

          if (invoiceToDelete) {
            const status = (invoiceToDelete as any).status;
            console.log('[CONTROLLER] 📋 Invoice found - Status:', status);
            
            // Don't delete if invoice is paid, sent, or overdue (likely legitimate)
            const protectedStatuses = ['paid', 'partially_paid', 'sent', 'overdue'];
            if (protectedStatuses.includes(status)) {
              console.log('[CONTROLLER] ⚠️ Facture protégée - Statut:', status, '- Pas supprimée');
            } else {
              console.log('[CONTROLLER] 🗑️ Suppression en cours...');
              
              // Delete invoice items first
              const itemsDeleted = await InvoiceItem.destroy({
                where: { invoiceId: duplicateInvoiceId },
              });
              console.log('[CONTROLLER] 📝 Items supprimés:', itemsDeleted);
              
              // Delete the invoice
              const result = await Invoice.destroy({
                where: { id: duplicateInvoiceId, tenantId },
              });
              
              if (result > 0) {
                invoiceDeleted = true;
                console.log('[CONTROLLER] ✅ Facture supprimée avec succès:', duplicateInvoiceId);
              }
            }
          } else {
            console.log('[CONTROLLER] ⚠️ Aucune facture trouvée pour suppression avec ID:', duplicateInvoiceId);
          }
        } catch (deleteError) {
          console.error('[CONTROLLER] ❌ Erreur lors de la suppression:', deleteError);
          throw deleteError;
        }
      } else {
        console.log('[CONTROLLER] ⚠️ Invoice ID invalide ou temporaire:', duplicateInvoiceId);
      }

      // Mark alert as false positive (not a real duplicate)
      await alert.update({
        status: 'false_positive',
        reviewedBy: userId,
        reviewedAt: new Date(),
        reviewNote: invoiceDeleted ? 'Refusée par l\'utilisateur - Facture supprimée' : 'Refusée par l\'utilisateur - Facture non trouvée',
      });

      res.json({
        success: true,
        message: invoiceDeleted ? 'Doublon refusé - Facture supprimée ✅' : 'Doublon refusé - Alerte fermée (facture non trouvée)',
        invoiceDeleted,
        alert: alert.toJSON(),
      });
    } catch (error) {
      logger.error('Error refusing duplicate invoice:', error);
      console.error('[CONTROLLER] 💥 Stack trace:', error);
      res.status(500).json({ message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }
}

export default new InvoiceController();