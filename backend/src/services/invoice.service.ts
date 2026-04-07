import { Invoice, InvoiceItem, Customer, InvoiceDuplicateAlert } from '../models';
import { logger } from '../utils/logger';
import { Op } from 'sequelize';
import { checkBeforeCreate } from '../services/invoice-duplicate-client.service';


class InvoiceService {

  /**
   * Generate unique invoice number for tenant
   */
  async generateInvoiceNumber(tenantId: string): Promise<string> {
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
    return `FACT-${year}-${month}-${sequenceNumber}`;
  }

  // ── NOUVEAU — Créer une facture + vérification doublon automatique ──────────

  /**
   * Create a new invoice and automatically check for duplicates
   */
  async createInvoice(
    tenantId: string,
    userId: string,
    data: {
      customerId: string;
      issueDate: Date;
      dueDate: Date;
      notes?: string;
      internalNotes?: string;
      currency?: string;
      items: Array<{
        description: string;
        quantity: number;
        unit?: string;
        priceHT: number;
        vatRate: number;
        totalHT: number;
        productId?: string;
      }>;
    }
  ) {
    try {
      // 1. Générer le numéro de facture
      const invoiceNumber = await this.generateInvoiceNumber(tenantId);

      // 2. Calculer les totaux
      const totalHT = data.items.reduce((sum, item) => sum + item.totalHT, 0);
      const totalTTC = data.items.reduce(
        (sum, item) => sum + item.totalHT * (1 + item.vatRate / 100),
        0
      );

      // 3. Objet temporaire pour vérification des doublons (pas créé en DB encore)
      const tempInvoice = {
        id: 'temp-' + Date.now(),
        tenantId,
        createdBy: userId,
        customerId: data.customerId,
        invoiceNumber,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        notes: data.notes,
        internalNotes: data.internalNotes,
        currency: data.currency || 'EUR',
        totalHT: parseFloat(totalHT.toFixed(2)),
        totalTTC: parseFloat(totalTTC.toFixed(2)),
        amountPaid: 0,
        status: 'draft',
        invoiceItems: data.items || [],
        createdAt: new Date(),
      };

      // 4. VÉRIFIER LES DOUBLONS AVANT CRÉATION
      console.log('[SERVICE] 🔍 Vérification doublons AVANT création de la facture');
      const duplicateCheckResult = await checkBeforeCreate(tempInvoice);

      // 5. CRÉER LA FACTURE (peu importe s'il y a doublon ou pas)
      // Si doublon: elle sera marquée pour review, si pas doublon: elle continue normalement
      const invoice = await Invoice.create({
        tenantId,
        createdBy: userId,
        customerId: data.customerId,
        invoiceNumber,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        notes: data.notes,
        internalNotes: data.internalNotes + (duplicateCheckResult.hasDuplicate ? '\n[ALERT] Doublon détecté - En attente de confirmation' : ''),
        currency: data.currency || 'EUR',
        totalHT: parseFloat(totalHT.toFixed(2)),
        totalTTC: parseFloat(totalTTC.toFixed(2)),
        amountPaid: 0,
        status: 'draft',
      });

      // 6. Créer les lignes de facture
      if (data.items?.length) {
        await InvoiceItem.bulkCreate(
          data.items.map((item) => ({
          ...item,
          unit: item.unit ?? 'unit',
          invoiceId: invoice.id,
        }))
        );
      }

      // 7. Recharger la facture complète avec ses items
      const invoiceWithItems = await Invoice.findByPk(invoice.id, {
        include: [
          { model: Customer, as: 'customer' },
          { model: InvoiceItem, as: 'invoiceItems' },
        ],
      });

      // 8. Si doublon détecté, mettre à jour l'alerte avec le vrai ID de facture
      if (duplicateCheckResult.hasDuplicate && duplicateCheckResult.alert) {
        console.log('[SERVICE] 📝 Mise à jour alerte avec ID facture réelle:', invoice.id);
        await InvoiceDuplicateAlert.update(
          { duplicateInvoiceId: invoice.id },
          { where: { id: duplicateCheckResult.alert.id } }
        );
      }

      return invoiceWithItems;
    } catch (error) {
      logger.error('Error creating invoice:', error);
      throw error;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Get all invoices for tenant with filters
   */
  async getTenantInvoices(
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

      if (filters?.customerId) where.customerId = filters.customerId;
      if (filters?.status) where.status = filters.status;

      if (filters?.startDate || filters?.endDate) {
        where.issueDate = {};
        if (filters.startDate) where.issueDate[Op.gte] = filters.startDate;
        if (filters.endDate) where.issueDate[Op.lte] = filters.endDate;
      }

      if (filters?.search) {
        where[Op.or] = [
          { invoiceNumber: { [Op.iLike]: `%${filters.search}%` } },
        ];
      }

      const invoices = await Invoice.findAll({
        where,
        include: [
          { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] },
          { model: InvoiceItem, as: 'invoiceItems' },
        ],
        order: [['createdAt', 'DESC']],
      });

      return invoices;
    } catch (error) {
      logger.error('Error getting tenant invoices:', error);
      throw error;
    }
  }

  /**
   * Get invoice by ID with all details
   */
  async getInvoiceById(invoiceId: string, tenantId: string) {
    try {
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
        include: [
          { model: Customer, as: 'customer' },
          { model: InvoiceItem, as: 'invoiceItems' },
        ],
      });

      return invoice;
    } catch (error) {
      logger.error('Error getting invoice:', error);
      throw error;
    }
  }

  /**
   * Confirm invoice (draft → confirmed)
   */
  async confirmInvoice(invoiceId: string, tenantId: string, userId: string) {
    try {
      const invoice = await Invoice.findOne({ where: { id: invoiceId, tenantId } });

      if (!invoice) throw new Error('Invoice not found');
      if (invoice.status !== 'draft') throw new Error('Only draft invoices can be confirmed');

      await invoice.update({ status: 'confirmed', updatedBy: userId });
      return this.getInvoiceById(invoiceId, tenantId);
    } catch (error) {
      logger.error('Error confirming invoice:', error);
      throw error;
    }
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(
    invoiceId: string,
    tenantId: string,
    userId: string,
    amountPaid: number
  ) {
    try {
      const invoice = await Invoice.findOne({ where: { id: invoiceId, tenantId } });
      if (!invoice) throw new Error('Invoice not found');

      let newStatus = invoice.status;
      if (amountPaid >= invoice.totalTTC) newStatus = 'paid';
      else if (amountPaid > 0) newStatus = 'partially_paid';

      await invoice.update({
        amountPaid: parseFloat(amountPaid.toFixed(2)),
        status: newStatus,
        updatedBy: userId,
      });

      return this.getInvoiceById(invoiceId, tenantId);
    } catch (error) {
      logger.error('Error updating payment status:', error);
      throw error;
    }
  }

  /**
   * Get invoice detail for display
   */
  async getInvoiceDetail(invoiceId: string, tenantId: string) {
    try {
      const invoice = await this.getInvoiceById(invoiceId, tenantId);
      if (!invoice) throw new Error('Invoice not found');

      return {
        ...invoice.toJSON(),
        formattedDate: new Intl.DateTimeFormat('fr-FR', {
          year: 'numeric', month: 'long', day: 'numeric',
        }).format(new Date(invoice.issueDate)),
        formattedDueDate: new Intl.DateTimeFormat('fr-FR', {
          year: 'numeric', month: 'long', day: 'numeric',
        }).format(new Date(invoice.dueDate)),
      };
    } catch (error) {
      logger.error('Error getting invoice detail:', error);
      throw error;
    }
  }
}

export default new InvoiceService();