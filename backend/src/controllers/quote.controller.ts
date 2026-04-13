import { Request, Response } from 'express';
import QuoteService from '../services/quote.service';
import { EmailService } from '../services/email.service';
import { Quote, Customer } from '../models';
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

class QuoteController {
  /**
   * Get all quotes for tenant
   */
  async getQuotes(req: Request, res: Response): Promise<void> {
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

      const quotes = await QuoteService.getTenantQuotes(tenantId, filters);
      res.json(quotes);
    } catch (error) {
      logger.error('Error getting quotes:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Get quote by ID
   */
  async getQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { quoteId } = req.params;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const quote = await QuoteService.getQuoteById(quoteId, tenantId);

      if (!quote) {
        res.status(404).json({ message: 'Quote not found' });
        return;
      }

      res.json(quote);
    } catch (error) {
      logger.error('Error getting quote:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Create new quote
   */
  async createQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { customerId, validUntilDate, items, notes, internalNotes } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      // Validation
      if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
        res.status(400).json({ message: 'Invalid quote data' });
        return;
      }

      if (!validUntilDate) {
        res.status(400).json({ message: 'Valid until date is required' });
        return;
      }

      const quote = await QuoteService.createQuote(tenantId, userId, {
        customerId,
        validUntilDate: new Date(validUntilDate),
        items,
        notes,
        internalNotes,
      });

      res.status(201).json(quote);
    } catch (error) {
      logger.error('Error creating quote:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * Update quote
   */
  async updateQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { quoteId } = req.params;
      const { validUntilDate, items, notes, internalNotes } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const quote = await QuoteService.updateQuote(quoteId, tenantId, userId, {
        validUntilDate: validUntilDate ? new Date(validUntilDate) : undefined,
        items,
        notes,
        internalNotes,
      });

      res.json(quote);
    } catch (error: any) {
      logger.error('Error updating quote:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be modified')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Confirm quote
   */
  async confirmQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { quoteId } = req.params;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const quote = await QuoteService.confirmQuote(quoteId, tenantId, userId);
      res.json(quote);
    } catch (error: any) {
      logger.error('Error confirming quote:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be confirmed')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Send quote by email
   */
  async sendQuoteEmail(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { quoteId } = req.params;
      const { subject, message, recipientEmail } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!subject || !message || !recipientEmail) {
        res.status(400).json({ message: 'Subject, message and recipient email are required' });
        return;
      }

      // Fetch quote with customer details
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        include: [{ model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }],
      });

      if (!quote) {
        res.status(404).json({ message: 'Quote not found' });
        return;
      }

      // Only allow sending confirmed quotes
      if (quote.status !== 'confirmed') {
        res.status(400).json({ message: 'Only confirmed quotes can be sent by email' });
        return;
      }

      // Prepare email data
      const emailData = {
        quoteNumber: quote.quoteNumber,
        customerEmail: recipientEmail,
        customerName: (quote.customer as any)?.name || 'Customer',
        subject,
        message,
        totalHT: quote.totalHT,
        totalTTC: quote.totalTTC,
        currency: quote.currency || 'EUR',
      };

      // Send email via EmailService
      await EmailService.sendQuoteEmail(emailData);

      // Mark quote as sent
      const updatedQuote = await QuoteService.markQuoteAsSent(quoteId, tenantId, userId);

      res.json({
        success: true,
        message: 'Quote email sent successfully',
        quote: updatedQuote,
      });
    } catch (error: any) {
      logger.error('Error sending quote email:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Convert quote to invoice
   */
  async convertToInvoice(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const userId = (req as any).userId;
      const { quoteId } = req.params;
      const { bankAccountId } = req.body;

      if (!tenantId || !userId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      logger.info(`Converting quote ${quoteId} to invoice for tenant ${tenantId}`);
      const invoice = await QuoteService.convertToInvoice(quoteId, tenantId, userId, bankAccountId);
      logger.info(`Invoice created successfully: ${invoice.id}`);

      res.status(201).json({
        success: true,
        message: 'Quote converted to invoice successfully',
        invoice,
      });
    } catch (error: any) {
      logger.error('Error converting quote to invoice:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be converted')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error', error: error.message });
      }
    }
  }

  /**
   * Delete quote
   */
  async deleteQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { quoteId } = req.params;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      await QuoteService.deleteQuote(quoteId, tenantId);

      res.json({ message: 'Quote deleted successfully' });
    } catch (error: any) {
      logger.error('Error deleting quote:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be deleted')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Archive quote (mark as cancelled)
   */
  async archiveQuote(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const { quoteId } = req.params;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      await QuoteService.archiveQuote(quoteId, tenantId);

      res.json({ message: 'Quote archived successfully' });
    } catch (error: any) {
      logger.error('Error archiving quote:', error);
      if (error.message.includes('not found') || error.message.includes('cannot be archived')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  }

  /**
   * Link quote items to products by matching names (backfill operation)
   * PUT /api/quotes/backfill/link-items-to-products
   */
  async linkQuoteItemsToProducts(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;

      if (!tenantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      logger.info(`[CONTROLLER] Backfill: Starting to link quote items to products for tenant ${tenantId}`);

      const result = await QuoteService.linkQuoteItemsToProducts(tenantId);

      res.json({
        message: 'Quote items backfill completed',
        data: result,
      });
    } catch (error: any) {
      logger.error('Error linking quote items to products:', error);
      res.status(500).json({ message: error.message || 'Internal server error' });
    }
  }
}

export default new QuoteController();
