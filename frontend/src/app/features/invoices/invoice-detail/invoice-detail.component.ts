import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InvoiceService, Invoice } from '../../../core/services/invoice.service';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './invoice-detail.component.html',
  styleUrls: ['./invoice-detail.component.scss']
})
export class InvoiceDetailComponent implements OnInit, OnDestroy {
  invoice: Invoice | null = null;
  error: string | null = null;
  
  showPaymentForm = false;
  paymentAmount = 0;
  submittingPayment = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const invoiceId = this.route.snapshot.paramMap.get('invoiceId');
    if (invoiceId) {
      this.loadInvoice(invoiceId);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadInvoice(invoiceId: string): void {
    this.error = null;

    this.invoiceService.getInvoice(invoiceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (invoice) => {
          this.invoice = invoice;
          this.paymentAmount = invoice.amountPaid;
          this.changeDetectorRef.markForCheck();
        },
        error: (error) => {
          console.error('Error loading invoice:', error);
          this.error = 'Erreur lors du chargement de la facture';
          this.changeDetectorRef.markForCheck();
        }
      });
  }

  confirmInvoice(): void {
    if (!this.invoice) return;

    if (!confirm('Êtes-vous sûr de vouloir confirmer cette facture ?')) {
      return;
    }

    this.invoiceService.confirmInvoice(this.invoice.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (invoice) => {
          this.invoice = invoice;
          this.changeDetectorRef.markForCheck();
          alert('Facture confirmée avec succès');
        },
        error: (error) => {
          console.error('Error confirming invoice:', error);
          alert('Erreur lors de la confirmation de la facture');
        }
      });
  }

  sendInvoice(): void {
    if (!this.invoice) return;

    const subject = `Facture ${this.invoice.invoiceNumber}`;
    const message = `Veuillez trouver ci-joint la facture ${this.invoice.invoiceNumber}`;
    const recipientEmail = this.invoice.customer?.email || '';

    if (!recipientEmail) {
      alert('Email du client non disponible');
      return;
    }

    this.invoiceService.sendInvoiceEmail(this.invoice.id, { subject, message, recipientEmail })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.invoice = response.invoice || this.invoice;
          this.changeDetectorRef.markForCheck();
          alert('Facture envoyée avec succès');
        },
        error: (error) => {
          console.error('Error sending invoice:', error);
          alert('Erreur lors de l\'envoi de la facture');
        }
      });
  }

  submitPayment(): void {
    if (!this.invoice || this.paymentAmount < 0) return;

    if (this.paymentAmount > this.invoice.totalTTC) {
      alert('Le montant payé ne peut pas dépasser le total TTC');
      return;
    }

    this.submittingPayment = true;

    this.invoiceService.updatePaymentStatus(this.invoice.id, this.paymentAmount)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (invoice) => {
          this.invoice = invoice;
          this.showPaymentForm = false;
          this.submittingPayment = false;
          this.changeDetectorRef.markForCheck();
          alert('Paiement enregistré avec succès');
        },
        error: (error) => {
          console.error('Error updating payment:', error);
          alert('Erreur lors de l\'enregistrement du paiement');
          this.submittingPayment = false;
        }
      });
  }

  deleteInvoice(): void {
    if (!this.invoice) return;

    if (!confirm('Êtes-vous sûr de vouloir supprimer cette facture ? Cette action ne peut pas être annulée.')) {
      return;
    }

    this.invoiceService.deleteInvoice(this.invoice.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          alert('Facture supprimée avec succès');
          this.changeDetectorRef.markForCheck();
          this.router.navigate(['/invoices']);
        },
        error: (error) => {
          console.error('Error deleting invoice:', error);
          alert('Erreur lors de la suppression de la facture');
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }

 printInvoice(): void {
  const printContent = document.querySelector('.invoice-template') as HTMLElement;
  if (!printContent) return;

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Facture ${this.invoice?.invoiceNumber}</title>
        <style>
          ${this.getInvoicePrintStyles()}
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
}

private getInvoicePrintStyles(): string {
  return `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
    .invoice-header-section { margin-bottom: 30px; border-bottom: 2px solid #0080ff; padding-bottom: 20px; }
    .header-row { display: flex; justify-content: space-between; align-items: flex-start; }
    .company-name { font-size: 28px; font-weight: 700; color: #0080ff; margin: 0 0 4px 0; }
    .slogan { font-size: 13px; color: #999; margin: 0; }
    .invoice-title { text-align: right; }
    .invoice-title h1 { font-size: 36px; font-weight: 700; color: #1a1a1a; margin: 0; letter-spacing: 2px; }
    .invoice-number { font-size: 14px; color: #666; margin: 4px 0 0 0; }
    .dates-section { display: flex; gap: 40px; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0; }
    .date-item { display: flex; flex-direction: column; }
    .label { font-weight: 600; color: #666; font-size: 12px; text-transform: uppercase; margin-bottom: 4px; }
    .value { font-size: 16px; color: #1a1a1a; font-weight: 500; }
    .parties-section { display: flex; gap: 40px; margin-bottom: 40px; }
    .from-section, .to-section { flex: 1; }
    h4 { font-size: 12px; font-weight: 700; color: #666; text-transform: uppercase; margin: 0 0 8px 0; letter-spacing: 1px; }
    p { margin: 4px 0; color: #333; font-size: 14px; }
    p.company-name, p.client-name { font-weight: 600; font-size: 15px; }
    p.company-address, p.client-address { color: #666; }
    p.company-contact, p.client-contact { color: #0080ff; font-size: 13px; }
    .items-section { margin-bottom: 30px; }
    .invoice-table { width: 100%; border-collapse: collapse; }
    thead { background: #f5f5f5; border-top: 2px solid #0080ff; border-bottom: 2px solid #0080ff; }
    th { padding: 12px 8px; text-align: right; font-weight: 600; color: #333; font-size: 13px; text-transform: uppercase; }
    th.description { text-align: left; }
    tbody tr { border-bottom: 1px solid #e0e0e0; }
    td { padding: 14px 8px; text-align: right; color: #333; font-size: 14px; }
    td.description { text-align: left; font-weight: 500; }
    .totals-section { display: flex; flex-direction: column; gap: 8px; margin-bottom: 40px; padding: 20px; background: #f9f9f9; border-left: 4px solid #0080ff; }
    .totals-row { display: flex; justify-content: space-between; font-size: 14px; }
    .totals-row .label { color: #666; font-weight: 500; }
    .totals-row .value { font-weight: 600; color: #333; }
    .totals-row.highlight .value { color: #f57c00; }
    .totals-row.total { font-size: 16px; border-top: 2px solid #0080ff; padding-top: 12px; margin-top: 12px; }
    .totals-row.total .label, .totals-row.total .value { font-weight: 700; color: #0080ff; }
    .payment-status-section { margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0; }
    .payment-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
    .payment-row .value.paid { color: #2e7d32; }
    .payment-row .value.remaining { color: #f57c00; }
    .progress-bar { height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; margin-bottom: 8px; }
    .progress-fill { height: 100%; background: #2e7d32; }
    .progress-label { display: block; font-size: 13px; color: #666; text-align: center; }
    .notes-section { margin-bottom: 30px; padding: 16px; background: #e3f2fd; border-radius: 6px; }
    .notes-section h4 { color: #1976d2; }
    .notes-section p { color: #1565c0; font-size: 14px; }
    .invoice-footer { text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0; }
    .thanks { font-size: 16px; font-weight: 600; color: #0080ff; margin: 0 0 8px 0; }
    .footer-text { font-size: 12px; color: #666; margin: 0; }
  `;
}

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(date));
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'draft': 'Brouillon',
      'confirmed': 'Confirmé',
      'sent': 'Envoyé',
      'paid': 'Payé',
      'partially_paid': 'Partiellement payé',
      'overdue': 'Dépassé',
      'cancelled': 'Annulé'
    };
    return labels[status] || status;
  }

  getRemainingAmount(): number {
    if (!this.invoice) return 0;
    return this.invoice.totalTTC - this.invoice.amountPaid;
  }

  getPaymentPercentage(): number {
    if (!this.invoice || this.invoice.totalTTC === 0) return 0;
    return (this.invoice.amountPaid / this.invoice.totalTTC) * 100;
  }
}
