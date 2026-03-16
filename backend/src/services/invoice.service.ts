import { Op, Transaction } from 'sequelize';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { InvoiceItem } from '../models/invoice-item.model';
import { Client } from '../models/client.model';
import { Tenant } from '../models/tenant.model';
import { RiskAlert } from '../models/risk-alert.model';
import { sequelize } from '../config/database';
import { TenantAccessService } from './tenant-access.service';
import { EmailService } from './email.service';
import PDFDocument from 'pdfkit';

export interface CreateInvoiceData {
  clientId: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
  termsAndConditions?: string;
  paymentMethod?: string;
  discount?: number;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
    unit?: string;
    sortOrder?: number;
  }[];
  anomalyThresholdMultiplier?: number;
  documentType?: 'invoice' | 'quote';
}

export interface InvoiceAnomalyInsight {
  invoiceId: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  total: number;
  historicalAverage: number;
  ratio: number;
  thresholdMultiplier: number;
  severity: 'medium' | 'high' | 'critical';
  sampleSize: number;
}

export class InvoiceService {
  private static formatCurrency(value: number): string {
    return `${value.toFixed(2)} EUR`;
  }

  private static getAnomalySeverity(ratio: number, thresholdMultiplier: number): 'medium' | 'high' | 'critical' {
    if (ratio >= thresholdMultiplier * 1.75) return 'critical';
    if (ratio >= thresholdMultiplier * 1.35) return 'high';
    return 'medium';
  }

  static async generateInvoiceNumber(tenantId: string, t?: Transaction, documentType: 'invoice' | 'quote' = 'invoice'): Promise<string> {
    const tenant = await Tenant.findByPk(tenantId, { transaction: t });
    const prefix = documentType === 'quote' ? 'QTE' : (tenant?.invoicePrefix || 'FAC');
    const nextNum = tenant?.invoiceNextNumber || 1;
    const formatted = String(nextNum).padStart(5, '0');
    await Tenant.update(
      { invoiceNextNumber: nextNum + 1 },
      { where: { id: tenantId }, transaction: t }
    );
    return `${prefix}-${new Date().getFullYear()}-${formatted}`;
  }

  static calculateItems(items: { quantity: number; unitPrice: number; vatRate: number }[]) {
    let subtotal = 0;
    let totalVat = 0;
    let total = 0;
    const calculated = items.map((item, idx) => {
      const itemSubtotal = Number((item.quantity * item.unitPrice).toFixed(2));
      const vatAmount = Number((itemSubtotal * item.vatRate) / 100).toFixed(2);
      const itemTotal = Number((itemSubtotal + Number(vatAmount)).toFixed(2));
      subtotal += itemSubtotal;
      totalVat += Number(vatAmount);
      total += itemTotal;
      return { ...item, subtotal: itemSubtotal, vatAmount: Number(vatAmount), total: itemTotal, sortOrder: idx };
    });
    return {
      items: calculated,
      subtotal: Number(subtotal.toFixed(2)),
      totalVat: Number(totalVat.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }

  static async create(tenantId: string, userId: string, data: CreateInvoiceData) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'edit_all']);
    const t = await sequelize.transaction();
    try {
      const client = await Client.findOne({ where: { id: data.clientId, tenantId }, transaction: t });
      if (!client) throw new Error('Client not found');

      const invoiceNumber = await this.generateInvoiceNumber(tenantId, t, data.documentType || 'invoice');
      const { items: calcItems, subtotal, totalVat, total } = this.calculateItems(data.items);
      const discount = data.discount || 0;
      const finalTotal = Number((total - discount).toFixed(2));

      const invoice = await Invoice.create(
        {
          tenantId,
          clientId: data.clientId,
          invoiceNumber,
          status: 'draft',
          issueDate: new Date(data.issueDate),
          dueDate: new Date(data.dueDate),
          subtotal,
          totalVat,
          total: finalTotal,
          discount,
          notes: data.notes,
          termsAndConditions: data.termsAndConditions,
          paymentMethod: data.paymentMethod,
          paidAmount: 0,
          createdBy: userId,
        },
        { transaction: t }
      );

      await InvoiceItem.bulkCreate(
        calcItems.map((item) => ({
          invoiceId: invoice.id,
          description: (data.items[item.sortOrder]?.description || '').trim(),
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
          vatAmount: item.vatAmount,
          subtotal: item.subtotal,
          total: item.total,
          unit: data.items[item.sortOrder]?.unit,
          sortOrder: item.sortOrder,
        })),
        { transaction: t }
      );

      await Client.increment('totalInvoiced', {
        by: finalTotal,
        where: { id: data.clientId },
        transaction: t,
      });

      await t.commit();

      const createdInvoice = await this.getById(invoice.id, tenantId, userId);
      const anomalyAlert = await this.detectInvoiceAnomaly(
        tenantId,
        data.clientId,
        finalTotal,
        invoice.id,
        data.anomalyThresholdMultiplier
      );

      return {
        invoice: createdInvoice,
        anomalyAlert,
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async detectInvoiceAnomaly(
    tenantId: string,
    clientId: string,
    invoiceTotal: number,
    invoiceId: string,
    multiplier?: number
  ) {
    const thresholdMultiplier = multiplier && multiplier > 0 ? multiplier : 3;

    const [result] = await sequelize.query(
      `SELECT
        COUNT(*)::int AS total_count,
        COALESCE(AVG(total), 0)::numeric AS avg_total
      FROM invoices
      WHERE tenant_id = :tenantId
        AND client_id = :clientId
        AND id <> :invoiceId
        AND status <> 'cancelled'
        AND deleted_at IS NULL`,
      {
        replacements: { tenantId, clientId, invoiceId },
        type: 'SELECT' as any,
      }
    );

    const totalCount = Number((result as any)?.total_count || 0);
    const avgTotal = Number((result as any)?.avg_total || 0);

    if (totalCount < 1 || avgTotal <= 0) {
      return null;
    }

    const ratio = invoiceTotal / avgTotal;
    if (ratio < thresholdMultiplier) {
      return null;
    }

    const existing = await RiskAlert.findOne({
      where: {
        tenantId,
        type: 'INVOICE_ANOMALY',
        entityId: invoiceId,
        isDismissed: false,
      },
    });

    if (existing) {
      return existing;
    }

    const severity = ratio >= thresholdMultiplier * 1.5 ? 'critical' : 'high';
    const alert = await RiskAlert.create({
      tenantId,
      type: 'INVOICE_ANOMALY',
      severity,
      title: 'Facture anormalement élevée détectée',
      message: `Montant ${this.formatCurrency(invoiceTotal)} vs moyenne client ${this.formatCurrency(avgTotal)} (${ratio.toFixed(2)}x).`,
      entityType: 'invoice',
      entityId: invoiceId,
      metadata: {
        thresholdMultiplier,
        historicalAverage: avgTotal,
        invoiceTotal,
        ratio,
        sampleSize: totalCount,
      },
    });

    return alert;
  }

  static async getAll(
    userId: string,
    tenantId: string,
    filters?: {
      status?: InvoiceStatus;
      clientId?: string;
      from?: string;
      to?: string;
      page?: number;
      limit?: number;
    }
  ) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'view_financial', 'view_reports', 'view_all']);
    const { status, clientId, from, to, page = 1, limit = 20 } = filters || {};
    const offset = (page - 1) * limit;
    const where: any = { tenantId };
    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (from || to) {
      where.issueDate = {};
      if (from) where.issueDate[Op.gte] = new Date(from);
      if (to) where.issueDate[Op.lte] = new Date(to);
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      include: [{ model: Client, as: 'client', attributes: ['id', 'name', 'email'] }],
      limit,
      offset,
      order: [['issueDate', 'DESC']],
    });

    return { invoices: rows, total: count, page, limit };
  }

  static async getById(id: string, tenantId: string, userId?: string) {
    if (userId) {
      await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'view_financial', 'view_reports', 'view_all']);
    }
    const invoice = await Invoice.findOne({
      where: { id, tenantId },
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' },
      ],
    });
    if (!invoice) throw new Error('Invoice not found');
    return invoice;
  }

  static async updateStatus(
    id: string,
    tenantId: string,
    userId: string,
    status: InvoiceStatus,
    data?: { paidAmount?: number; paidAt?: string }
  ) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'edit_financial', 'edit_all']);
    const invoice = await Invoice.findOne({ where: { id, tenantId } });
    if (!invoice) throw new Error('Invoice not found');

    const update: any = { status };
    if (status === 'sent') update.sentAt = new Date();

    if (status === 'sent' && String(invoice.invoiceNumber).startsWith('QTE-')) {
      update.invoiceNumber = await this.generateInvoiceNumber(tenantId);
    }
    if (status === 'paid') {
      update.paidAmount = invoice.total;
      update.paidAt = new Date();
      await Client.increment('totalPaid', { by: Number(invoice.total), where: { id: invoice.clientId } });
    }
    if (status === 'partial' && data?.paidAmount) {
      update.paidAmount = data.paidAmount;
      if (data.paidAt) update.paidAt = new Date(data.paidAt);
      await Client.increment('totalPaid', { by: data.paidAmount, where: { id: invoice.clientId } });
    }
    if (status === 'cancelled') update.cancelledAt = new Date();

    return invoice.update(update);
  }

  static async delete(id: string, tenantId: string, userId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'delete_all']);
    const invoice = await Invoice.findOne({ where: { id, tenantId } });
    if (!invoice) throw new Error('Invoice not found');
    if (invoice.status !== 'draft') throw new Error('Only draft invoices can be deleted');
    await Client.decrement('totalInvoiced', { by: Number(invoice.total), where: { id: invoice.clientId } });
    await invoice.destroy();
  }

  static async getStats(tenantId: string, userId: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'view_financial', 'view_reports', 'view_all']);
    const [stats] = await sequelize.query(
      `SELECT
        COUNT(*) FILTER (WHERE status != 'cancelled') AS total,
        COUNT(*) FILTER (WHERE status = 'draft') AS draft,
        COUNT(*) FILTER (WHERE status IN ('sent','pending')) AS pending,
        COUNT(*) FILTER (WHERE status = 'paid') AS paid,
        COUNT(*) FILTER (WHERE status = 'overdue') AS overdue,
        COUNT(*) FILTER (WHERE status = 'partial') AS partial,
        COALESCE(SUM(total) FILTER (WHERE status != 'cancelled'), 0) AS total_amount,
        COALESCE(SUM(total) FILTER (WHERE status = 'paid'), 0) AS paid_amount,
        COALESCE(SUM(total - paid_amount) FILTER (WHERE status IN ('sent','pending','overdue','partial')), 0) AS receivable_amount,
        COALESCE(SUM(total - paid_amount) FILTER (WHERE status = 'overdue'), 0) AS overdue_amount
      FROM invoices
      WHERE tenant_id = :tenantId AND deleted_at IS NULL`,
      { replacements: { tenantId }, type: 'SELECT' as any }
    );
    return stats;
  }

  static async getAnomalyInsights(
    tenantId: string,
    userId: string,
    options?: {
      thresholdMultiplier?: number;
      minHistory?: number;
      lookbackInvoices?: number;
      limit?: number;
    }
  ) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'view_financial', 'view_reports', 'view_all']);

    const thresholdMultiplier = options?.thresholdMultiplier && options.thresholdMultiplier > 0 ? options.thresholdMultiplier : 2.5;
    const minHistory = options?.minHistory && options.minHistory > 0 ? Math.floor(options.minHistory) : 3;
    const lookbackInvoices = options?.lookbackInvoices && options.lookbackInvoices > 0 ? Math.floor(options.lookbackInvoices) : 12;
    const limit = options?.limit && options.limit > 0 ? Math.floor(options.limit) : 100;

    const invoices = await Invoice.findAll({
      where: { tenantId, status: { [Op.ne]: 'cancelled' } },
      include: [{ model: Client, as: 'client', attributes: ['id', 'name'] }],
      order: [
        ['clientId', 'ASC'],
        ['issueDate', 'ASC'],
      ],
    });

    const byClient = new Map<string, any[]>();
    for (const invoice of invoices as any[]) {
      const key = String(invoice.clientId);
      const bucket = byClient.get(key) || [];
      bucket.push(invoice);
      byClient.set(key, bucket);
    }

    const anomalies: InvoiceAnomalyInsight[] = [];
    for (const clientInvoices of byClient.values()) {
      for (let i = 0; i < clientInvoices.length; i += 1) {
        const current = clientInvoices[i];
        const start = Math.max(0, i - lookbackInvoices);
        const history = clientInvoices.slice(start, i);
        if (history.length < minHistory) continue;

        const historyTotals = history
          .map((item: any) => Number(item.total || 0))
          .filter((amount: number) => amount > 0);

        if (historyTotals.length < minHistory) continue;

        const historicalAverage = historyTotals.reduce((sum: number, amount: number) => sum + amount, 0) / historyTotals.length;
        const total = Number(current.total || 0);
        if (historicalAverage <= 0 || total <= 0) continue;

        const ratio = total / historicalAverage;
        if (ratio < thresholdMultiplier) continue;

        anomalies.push({
          invoiceId: String(current.id),
          invoiceNumber: String(current.invoiceNumber),
          clientId: String(current.clientId),
          clientName: String(current.client?.name || 'Client'),
          issueDate: String(current.issueDate),
          dueDate: String(current.dueDate),
          total,
          historicalAverage: Number(historicalAverage.toFixed(2)),
          ratio: Number(ratio.toFixed(2)),
          thresholdMultiplier,
          severity: this.getAnomalySeverity(ratio, thresholdMultiplier),
          sampleSize: historyTotals.length,
        });
      }
    }

    anomalies.sort((a, b) => b.ratio - a.ratio);

    return {
      summary: {
        scannedInvoices: invoices.length,
        clientsConsidered: byClient.size,
        anomaliesDetected: anomalies.length,
        thresholdMultiplier,
        minHistory,
        lookbackInvoices,
      },
      anomalies: anomalies.slice(0, limit),
    };
  }

  static async runInvoiceAnomalyAnalysis(
    tenantId: string,
    userId: string,
    options?: {
      thresholdMultiplier?: number;
      minHistory?: number;
      lookbackInvoices?: number;
    }
  ) {
    const analysis = await this.getAnomalyInsights(tenantId, userId, {
      thresholdMultiplier: options?.thresholdMultiplier,
      minHistory: options?.minHistory,
      lookbackInvoices: options?.lookbackInvoices,
      limit: 500,
    });

    let alertsCreated = 0;
    for (const anomaly of analysis.anomalies) {
      const existing = await RiskAlert.findOne({
        where: {
          tenantId,
          type: 'INVOICE_ANOMALY',
          entityId: anomaly.invoiceId,
          isDismissed: false,
        },
      });

      if (existing) continue;

      await RiskAlert.create({
        tenantId,
        type: 'INVOICE_ANOMALY',
        severity: anomaly.severity,
        title: 'Anomalie facture detectee (IA)',
        message: `Facture ${anomaly.invoiceNumber}: ${this.formatCurrency(anomaly.total)} vs moyenne ${this.formatCurrency(anomaly.historicalAverage)} (${anomaly.ratio.toFixed(2)}x).`,
        entityType: 'invoice',
        entityId: anomaly.invoiceId,
        metadata: {
          source: 'invoice-anomaly-analysis',
          thresholdMultiplier: anomaly.thresholdMultiplier,
          historicalAverage: anomaly.historicalAverage,
          invoiceTotal: anomaly.total,
          ratio: anomaly.ratio,
          sampleSize: anomaly.sampleSize,
          clientId: anomaly.clientId,
          clientName: anomaly.clientName,
        },
      });

      alertsCreated += 1;
    }

    return {
      ...analysis,
      alertsCreated,
      alertsSkipped: analysis.anomalies.length - alertsCreated,
    };
  }

  static async generatePdfBuffer(id: string, tenantId: string, userId: string): Promise<Buffer> {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'view_financial', 'view_reports', 'view_all']);

    const invoice = await Invoice.findOne({
      where: { id, tenantId },
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' },
        { model: Tenant, as: 'tenant' },
      ],
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const invoiceAny = invoice as any;
    const client = invoiceAny.client;
    const tenant = invoiceAny.tenant;
    const items = (invoiceAny.items || []) as InvoiceItem[];

    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(18).text(tenant?.name || 'Entreprise', { align: 'left' });
      doc.moveDown(0.5);
      doc.fontSize(12).text(`Facture: ${invoice.invoiceNumber}`);
      doc.text(`Date: ${invoice.issueDate}`);
      doc.text(`Echeance: ${invoice.dueDate}`);
      doc.text(`Statut: ${invoice.status}`);

      doc.moveDown();
      doc.fontSize(13).text('Client', { underline: true });
      doc.fontSize(11).text(client?.name || '-');
      if (client?.email) doc.text(client.email);
      if (client?.address) doc.text(client.address);

      doc.moveDown();
      doc.fontSize(13).text('Lignes', { underline: true });
      doc.moveDown(0.5);

      items.forEach((item) => {
        const qty = Number((item as any).quantity || 0);
        const unitPrice = Number((item as any).unitPrice || 0);
        const lineTotal = Number((item as any).total || 0);
        doc.fontSize(10).text(`${(item as any).description || ''}`);
        doc.fontSize(10).fillColor('#444').text(`${qty} x ${this.formatCurrency(unitPrice)}  |  TVA ${Number((item as any).vatRate || 0)}%  |  Total ${this.formatCurrency(lineTotal)}`);
        doc.fillColor('#000');
        doc.moveDown(0.4);
      });

      doc.moveDown();
      doc.fontSize(12).text(`Sous-total: ${this.formatCurrency(Number(invoice.subtotal))}`, { align: 'right' });
      doc.text(`TVA: ${this.formatCurrency(Number(invoice.totalVat))}`, { align: 'right' });
      doc.text(`Remise: ${this.formatCurrency(Number(invoice.discount || 0))}`, { align: 'right' });
      doc.fontSize(13).text(`Total TTC: ${this.formatCurrency(Number(invoice.total))}`, { align: 'right' });

      if (invoice.notes) {
        doc.moveDown();
        doc.fontSize(11).text(`Notes: ${invoice.notes}`);
      }

      if ((tenant as any)?.invoiceFooter) {
        doc.moveDown(2);
        doc.fontSize(10).fillColor('#666').text((tenant as any).invoiceFooter);
      }

      doc.end();
    });
  }

  static async sendInvoiceEmail(id: string, tenantId: string, userId: string, recipientEmail?: string) {
    await TenantAccessService.requirePermission(userId, tenantId, ['manage_invoices', 'edit_financial', 'edit_all']);

    const invoice = await Invoice.findOne({
      where: { id, tenantId },
      include: [
        { model: Client, as: 'client' },
      ],
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const invoiceAny = invoice as any;
    const targetEmail = recipientEmail || invoiceAny.client?.email;
    if (!targetEmail) {
      throw new Error('Client email is missing');
    }

    const pdfBuffer = await this.generatePdfBuffer(id, tenantId, userId);
    await EmailService.sendInvoiceEmail({
      email: targetEmail,
      clientName: invoiceAny.client?.name || 'Client',
      invoiceNumber: invoice.invoiceNumber,
      issueDate: String(invoice.issueDate),
      dueDate: String(invoice.dueDate),
      total: Number(invoice.total),
      pdfBuffer,
      fileName: `${invoice.invoiceNumber}.pdf`,
    });

    if (invoice.status === 'draft') {
      await invoice.update({ status: 'sent', sentAt: new Date() });
    }

    return { message: 'Invoice email sent successfully', recipientEmail: targetEmail };
  }
}
