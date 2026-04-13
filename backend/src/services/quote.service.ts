import { sequelize } from '../config/database';
import { Quote, QuoteItem, Invoice, InvoiceItem, Customer, Product } from '../models';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import { checkAfterCreate } from './invoice-duplicate-client.service';

interface QuoteItemInput {
  productId?: string;
  description: string;
  quantity: number;
  unit?: string;
  priceHT: number;
  vatRate?: number;
}

interface CreateQuoteDTO {
  customerId: string;
  validUntilDate: Date;
  items: QuoteItemInput[];
  notes?: string;
  internalNotes?: string;
}

interface UpdateQuoteDTO {
  validUntilDate?: Date;
  items?: QuoteItemInput[];
  notes?: string;
  internalNotes?: string;
}

class QuoteService {
  /**
   * Generate unique quote number for tenant
   */
  async generateQuoteNumber(tenantId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');

    // Count quotes for this tenant this month
    const count = await Quote.count({
      where: {
        tenantId,
        createdAt: {
          [Op.gte]: new Date(year, today.getMonth(), 1),
          [Op.lt]: new Date(year, today.getMonth() + 1, 1),
        },
      },
    });

    const sequenceNumber = String(count + 1).padStart(4, '0');
    return `DEV-${year}-${month}-${sequenceNumber}`;
  }

  /**
   * Get all quotes for tenant with filters
   */
  async getTenantQuotes(
    tenantId: string,
    filters?: {
      customerId?: string;
      status?: string;
      search?: string;
      startDate?: Date;
      endDate?: Date;
    }
  ) {
    try {
      const where: any = { tenantId };

      if (filters?.customerId) {
        where.customerId = filters.customerId;
      }

      if (filters?.status) {
        where.status = filters.status;
      }

      if (filters?.startDate || filters?.endDate) {
        where.issueDate = {};
        if (filters.startDate) where.issueDate[Op.gte] = filters.startDate;
        if (filters.endDate) where.issueDate[Op.lte] = filters.endDate;
      }

      if (filters?.search) {
        where[Op.or] = [
          { quoteNumber: { [Op.iLike]: `%${filters.search}%` } },
          // Add search in customer name via include
        ];
      }

      const quotes = await Quote.findAll({
        where,
        include: [
          { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] },
          { model: QuoteItem, as: 'quoteItems' },
        ],
        order: [['createdAt', 'DESC']],
      });

      return quotes;
    } catch (error) {
      logger.error('Error getting tenant quotes:', error);
      throw error;
    }
  }

  /**
   * Get quote by ID
   */
  async getQuoteById(quoteId: string, tenantId: string) {
    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        include: [
          { model: Customer, as: 'customer' },
          { model: QuoteItem, as: 'quoteItems' },
        ],
      });

      return quote;
    } catch (error) {
      logger.error('Error getting quote:', error);
      throw error;
    }
  }

  /**
   * Create new quote
   */
  async createQuote(tenantId: string, userId: string, data: CreateQuoteDTO) {
    const transaction = await sequelize.transaction();

    try {
      // Generate quote number
      const quoteNumber = await this.generateQuoteNumber(tenantId);

      // Calculate totals
      let totalHT = 0;
      const itemsWithTotals = data.items.map((item) => {
        const itemTotal = Number(item.quantity) * Number(item.priceHT);
        totalHT += itemTotal;
        return {
          ...item,
          totalHT: itemTotal,
        };
      });

      // Calculate total TTC (with VAT)
      let totalTTC = 0;
      itemsWithTotals.forEach((item) => {
        const vatRate = item.vatRate || 20;
        const vat = item.totalHT * (vatRate / 100);
        totalTTC += item.totalHT + vat;
      });

      // Create quote
      const quote = await Quote.create(
        {
          id: uuidv4(),
          tenantId,
          customerId: data.customerId,
          quoteNumber,
          status: 'draft',
          issueDate: new Date(),
          validUntilDate: data.validUntilDate,
          totalHT: parseFloat(totalHT.toFixed(2)),
          totalTTC: parseFloat(totalTTC.toFixed(2)),
          notes: data.notes,
          internalNotes: data.internalNotes,
          createdBy: userId,
          currency: 'EUR',
        },
        { transaction }
      );

      // Create quote items
      for (const item of itemsWithTotals) {
        await QuoteItem.create(
          {
            id: uuidv4(),
            quoteId: quote.id,
            productId: item.productId || undefined, // Convert empty string to undefined
            description: item.description,
            quantity: item.quantity,
            unit: item.unit || 'unit',
            priceHT: item.priceHT,
            vatRate: item.vatRate || 20,
            totalHT: item.totalHT,
          },
          { transaction }
        );
      }

      await transaction.commit();

      // Reload with associations
      return this.getQuoteById(quote.id, tenantId);
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating quote:', error);
      throw error;
    }
  }

  /**
   * Update quote (only draft quotes)
   */
  async updateQuote(quoteId: string, tenantId: string, userId: string, data: UpdateQuoteDTO) {
    const transaction = await sequelize.transaction();

    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        transaction,
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      if (quote.status !== 'draft') {
        throw new Error('Only draft quotes can be modified');
      }

      // Update quote fields
      const updates: any = {
        updatedBy: userId,
      };

      if (data.validUntilDate) updates.validUntilDate = data.validUntilDate;
      if (data.notes !== undefined) updates.notes = data.notes;
      if (data.internalNotes !== undefined) updates.internalNotes = data.internalNotes;

      // Update items if provided
      if (data.items) {
        // Delete existing items
        await QuoteItem.destroy({ where: { quoteId }, transaction });

        // Calculate new totals
        let totalHT = 0;
        const itemsWithTotals = data.items.map((item) => {
          const itemTotal = Number(item.quantity) * Number(item.priceHT);
          totalHT += itemTotal;
          return {
            ...item,
            totalHT: itemTotal,
          };
        });

        // Calculate total TTC
        let totalTTC = 0;
        itemsWithTotals.forEach((item) => {
          const vatRate = item.vatRate || 20;
          const vat = item.totalHT * (vatRate / 100);
          totalTTC += item.totalHT + vat;
        });

        // Update totals
        updates.totalHT = parseFloat(totalHT.toFixed(2));
        updates.totalTTC = parseFloat(totalTTC.toFixed(2));

        // Create new items
        for (const item of itemsWithTotals) {
          await QuoteItem.create(
            {
              id: uuidv4(),
              quoteId,
              productId: item.productId || undefined, // Convert empty string to undefined
              description: item.description,
              quantity: item.quantity,
              unit: item.unit || 'unit',
              priceHT: item.priceHT,
              vatRate: item.vatRate || 20,
              totalHT: item.totalHT,
            },
            { transaction }
          );
        }
      }

      await quote.update(updates, { transaction });
      await transaction.commit();

      return this.getQuoteById(quoteId, tenantId);
    } catch (error) {
      await transaction.rollback();
      logger.error('Error updating quote:', error);
      throw error;
    }
  }

  /**
   * Confirm quote (change status from draft to confirmed)
   */
  async confirmQuote(quoteId: string, tenantId: string, userId: string) {
    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      if (quote.status !== 'draft') {
        throw new Error('Only draft quotes can be confirmed');
      }

      await quote.update({
        status: 'confirmed',
        updatedBy: userId,
      });

      return this.getQuoteById(quoteId, tenantId);
    } catch (error) {
      logger.error('Error confirming quote:', error);
      throw error;
    }
  }

  /**
   * Mark quote as sent
   */
  async markQuoteAsSent(quoteId: string, tenantId: string, userId: string) {
    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      await quote.update({
        status: 'sent',
        sentAt: new Date(),
        sentBy: userId,
        updatedBy: userId,
      });

      return this.getQuoteById(quoteId, tenantId);
    } catch (error) {
      logger.error('Error marking quote as sent:', error);
      throw error;
    }
  }

  /**
   * Convert quote to invoice
   */
  async convertToInvoice(quoteId: string, tenantId: string, userId: string, bankAccountId?: string) {
    const transaction = await sequelize.transaction();

    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        include: [{ model: QuoteItem, as: 'quoteItems' }],
        transaction,
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      // Confirm quote if not already confirmed
      if (quote.status !== 'confirmed') {
        await quote.update(
          {
            status: 'confirmed',
            updatedBy: userId,
          },
          { transaction }
        );
      }

      // Check if already converted
      if (quote.convertedToInvoiceId) {
        const invoice = await Invoice.findOne({
          where: { id: quote.convertedToInvoiceId },
        });
        if (invoice) {
          return invoice;
        }
      }

      // Generate invoice number
      const invoiceNumber = await this.generateInvoiceNumber(tenantId);

      // Calculate due date (today + 30 days by default, or based on customer payment terms)
      const today = new Date();
      const dueDate = new Date(today.setDate(today.getDate() + 30));

      // Create invoice with status confirmed
      const invoice = await Invoice.create(
        {
          id: uuidv4(),
          tenantId,
          customerId: quote.customerId,
          invoiceNumber,
          status: 'confirmed',
          issueDate: new Date(),
          dueDate,
          currency: quote.currency,
          totalHT: quote.totalHT,
          totalTTC: quote.totalTTC,
          amountPaid: 0,
          notes: quote.notes,
          internalNotes: quote.internalNotes,
          createdBy: userId,
          quoteId: quote.id,
          bankAccountId,
        },
        { transaction }
      );

      // Create invoice items from quote items
      const quoteItems = quote.quoteItems || [];
      for (const quoteItem of quoteItems) {
        await InvoiceItem.create(
          {
            id: uuidv4(),
            invoiceId: invoice.id,
            quoteItemId: quoteItem.id,
            productId: quoteItem.productId,
            description: quoteItem.description,
            quantity: quoteItem.quantity,
            unit: quoteItem.unit,
            priceHT: quoteItem.priceHT,
            vatRate: quoteItem.vatRate,
            totalHT: quoteItem.totalHT,
          },
          { transaction }
        );
      }

      // 🔴 DEDUCT STOCK FOR EACH PRODUCT
      logger.info(`[STOCK] === Starting stock deduction for ${quoteItems.length} quote items ===`);
      
      for (const quoteItem of quoteItems) {
        logger.info(
          `[STOCK] Processing item: ${quoteItem.description}, quantity: ${quoteItem.quantity}, productId: ${quoteItem.productId}`
        );

        if (!quoteItem.productId) {
          logger.warn(`[STOCK] Item "${quoteItem.description}" has no productId - skipping stock deduction`);
          continue;
        }

        try {
          logger.info(`[STOCK] Fetching product ${quoteItem.productId} for tenant ${tenantId}`);
          const product = await Product.findOne({
            where: { id: quoteItem.productId, tenantId },
            transaction,
          });

          if (!product) {
            logger.warn(
              `[STOCK] ⚠️  Product ${quoteItem.productId} not found for tenant ${tenantId}`
            );
            continue;
          }

          const currentQuantity = product.quantity || 0;
          const quantityToDeduct = Number(quoteItem.quantity);
          const newQuantity = Math.max(0, currentQuantity - quantityToDeduct);

          logger.info(
            `[STOCK] Updating product ${product.id} (${product.name}): ${currentQuantity} - ${quantityToDeduct} = ${newQuantity}`
          );

          await product.update(
            { quantity: newQuantity },
            { transaction }
          );

          logger.info(
            `[STOCK] ✅ Product stock updated successfully: ${product.id} (${product.name}): ${currentQuantity} → ${newQuantity}`
          );
        } catch (error) {
          logger.error(`[STOCK] ❌ Error deducting stock for product ${quoteItem.productId}:`, error);
          throw error;
        }
      }

      logger.info(`[STOCK] === Stock deduction completed ===`);

      // Update quote with converted invoice reference
      await quote.update(
        {
          convertedToInvoiceId: invoice.id,
          updatedBy: userId,
        },
        { transaction }
      );

      await transaction.commit();

      // Reload invoice with items for duplicate check
      const invoiceWithItems = await Invoice.findByPk(invoice.id, {
        include: [
          { model: Customer, as: 'customer' },
          { model: InvoiceItem, as: 'invoiceItems' },
        ],
      });

      // Trigger duplicate check (non-blocking)
      if (invoiceWithItems) {
        console.log(`[SERVICE] 🔄 setImmediate trigger pour quote conversion ${invoice.id}`);
        setImmediate(() => {
          console.log(`[SERVICE] 🚀 checkAfterCreate démarré pour ${invoiceWithItems.id}`);
          checkAfterCreate(invoiceWithItems).catch((err) => {
            console.error('[SERVICE] ❌ Erreur vérification doublon :', err);
            logger.error('[DUPLICATE] Erreur vérification doublon (quote conversion):', err);
          });
        });
      }

      return invoiceWithItems || invoice;
    } catch (error) {
      await transaction.rollback();
      logger.error('Error converting quote to invoice:', error);
      throw error;
    }
  }

  /**
   * Delete quote (only draft)
   */
  async deleteQuote(quoteId: string, tenantId: string) {
    const transaction = await sequelize.transaction();

    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        transaction,
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      if (quote.status !== 'draft') {
        throw new Error('Only draft quotes can be deleted');
      }

      // Delete items first
      await QuoteItem.destroy({ where: { quoteId }, transaction });

      // Delete quote
      await quote.destroy({ transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      logger.error('Error deleting quote:', error);
      throw error;
    }
  }

  /**
   * Archive quote (mark as cancelled/archived)
   */
  async archiveQuote(quoteId: string, tenantId: string) {
    const transaction = await sequelize.transaction();

    try {
      const quote = await Quote.findOne({
        where: { id: quoteId, tenantId },
        transaction,
      });

      if (!quote) {
        throw new Error('Quote not found');
      }

      if (quote.status !== 'confirmed') {
        throw new Error('Only confirmed quotes can be archived');
      }

      // Update status to cancelled
      await quote.update(
        { status: 'cancelled' },
        { transaction }
      );

      await transaction.commit();
      
      logger.info(`Quote ${quoteId} archived successfully`);
    } catch (error) {
      await transaction.rollback();
      logger.error('Error archiving quote:', error);
      throw error;
    }
  }

  /**
   * Generate unique invoice number
   */
  private async generateInvoiceNumber(tenantId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');

    const count = await Invoice.count({
      where: {
        tenantId,
        createdAt: {
          [Op.gte]: new Date(year, today.getMonth(), 1),
          [Op.lt]: new Date(year, today.getMonth() + 1, 1),
        },
      },
    });

    const sequenceNumber = String(count + 1).padStart(4, '0');
    return `INV-${year}-${month}-${sequenceNumber}`;
  }

  /**
   * Link QuoteItems to Products by matching names
   * Used to backfill productIds for existing quotes that don't have them
   */
  async linkQuoteItemsToProducts(tenantId: string) {
    try {
      logger.info(`[QUOTE_ITEMS_LINKING] Starting to link quote items to products for tenant ${tenantId}`);

      // Get all quote items without productId for this tenant
      const quoteItems = await QuoteItem.findAll({
        where: sequelize.where(sequelize.col('productId'), Op.is, null),
        include: [
          {
            model: Quote,
            as: 'quote',
            where: { tenantId },
            attributes: ['id'],
          },
        ],
      });

      logger.info(`[QUOTE_ITEMS_LINKING] Found ${quoteItems.length} quote items without productId`);

      let linkedCount = 0;

      for (const item of quoteItems) {
        try {
          // Try to find product by matching description with product name
          const product = await Product.findOne({
            where: {
              tenantId,
              name: { [Op.like]: `%${item.description}%` },
              isActive: true,
            },
          });

          if (product) {
            await item.update({ productId: product.id });
            linkedCount++;
            logger.info(
              `[QUOTE_ITEMS_LINKING] ✅ Linked quote item "${item.description}" to product "${product.name}" (${product.id})`
            );
          } else {
            logger.warn(
              `[QUOTE_ITEMS_LINKING] ⚠️  Could not find matching product for quote item "${item.description}"`
            );
          }
        } catch (error) {
          logger.error(`[QUOTE_ITEMS_LINKING] Error processing quote item ${item.id}:`, error);
        }
      }

      logger.info(
        `[QUOTE_ITEMS_LINKING] Completed: ${linkedCount}/${quoteItems.length} items linked successfully`
      );

      return {
        totalItems: quoteItems.length,
        linkedItems: linkedCount,
        message: `${linkedCount} out of ${quoteItems.length} quote items successfully linked to products`,
      };
    } catch (error) {
      logger.error('Error linking quote items to products:', error);
      throw error;
    }
  }
}

export default new QuoteService();
