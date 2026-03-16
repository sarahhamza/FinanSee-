import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { InvoiceService, InvoiceAnomalyInsight } from '../../../core/services/invoice.service';
import { ClientService } from '../../../core/services/client.service';
import { TenantService } from '../../../core/services/tenant.service';
import { Client, Invoice, InvoiceStatus, UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss']
})
export class InvoiceListComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  invoices: Invoice[] = [];
  clients: Client[] = [];
  stats: any = null;
  isLoading = false;
  error = '';
  successMessage = '';
  showForm = false;
  isQuotePage = false;
  isAnalyzing = false;
  anomalySummary: { anomaliesDetected: number; thresholdMultiplier: number } | null = null;
  anomalyByInvoiceId: Record<string, InvoiceAnomalyInsight> = {};

  filters = this.fb.group({
    status: [''],
    clientId: ['']
  });

  invoiceForm = this.fb.group({
    clientId: [''],
    issueDate: [new Date().toISOString().slice(0, 10)],
    dueDate: [''],
    paymentMethod: ['Virement'],
    notes: [''],
    discount: [0],
    description: [''],
    quantity: [1],
    unitPrice: [0],
    vatRate: [20]
  });

  readonly statuses: InvoiceStatus[] = ['draft', 'sent', 'pending', 'paid', 'overdue', 'partial', 'cancelled'];

  constructor(
    private fb: FormBuilder,
    private invoiceService: InvoiceService,
    private clientService: ClientService,
    private tenantService: TenantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isQuotePage = this.router.url.includes('/quotes');
    this.tenantService.currentTenant$.subscribe((tenant) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadClients();
        this.loadData();
      }
    });
  }

  loadClients(): void {
    if (!this.currentTenant) return;
    this.clientService.getAll(this.currentTenant.tenantId, { limit: 100 }).subscribe({
      next: (response) => (this.clients = response.clients)
    });
  }

  loadData(): void {
    if (!this.currentTenant) return;
    this.isLoading = true;
    this.invoiceService
      .getAll(this.currentTenant.tenantId, {
        status: (this.filters.value.status || undefined) as InvoiceStatus | undefined,
        clientId: this.filters.value.clientId || undefined
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          this.successMessage = '';
          this.invoices = response.invoices;
          this.loadAnomalies();
        },
        error: () => {
          this.error = 'Impossible de charger les factures';
        }
      });

    this.invoiceService.getStats(this.currentTenant.tenantId).subscribe({
      next: (stats) => (this.stats = stats)
    });
  }

  loadAnomalies(): void {
    if (!this.currentTenant) return;

    this.invoiceService
      .getAnomalies(this.currentTenant.tenantId, { limit: 200 })
      .subscribe({
        next: (response) => {
          this.anomalySummary = {
            anomaliesDetected: response.summary?.anomaliesDetected || 0,
            thresholdMultiplier: response.summary?.thresholdMultiplier || 2.5,
          };

          this.anomalyByInvoiceId = (response.anomalies || []).reduce((acc, anomaly) => {
            acc[anomaly.invoiceId] = anomaly;
            return acc;
          }, {} as Record<string, InvoiceAnomalyInsight>);
        },
        error: () => {
          this.anomalySummary = null;
          this.anomalyByInvoiceId = {};
        }
      });
  }

  runAiAnomalyAnalysis(): void {
    if (!this.currentTenant || this.isAnalyzing) return;

    this.isAnalyzing = true;
    this.invoiceService
      .runAnomalyAnalysis(this.currentTenant.tenantId)
      .pipe(finalize(() => (this.isAnalyzing = false)))
      .subscribe({
        next: (response) => {
          const detected = response.summary?.anomaliesDetected || 0;
          const created = response.alertsCreated || 0;
          this.error = '';
          this.successMessage = `Analyse IA terminee: ${detected} anomalies detectees, ${created} nouvelles alertes creees.`;
          this.loadAnomalies();
        },
        error: () => {
          this.error = 'Analyse IA des anomalies impossible';
          this.successMessage = '';
        }
      });
  }

  createInvoice(): void {
    if (!this.currentTenant || !this.invoiceForm.value.clientId || !this.invoiceForm.value.description) return;

    const payload = this.invoiceForm.getRawValue();
    this.invoiceService
      .create(this.currentTenant.tenantId, {
        documentType: this.isQuotePage ? 'quote' : 'invoice',
        clientId: payload.clientId,
        issueDate: payload.issueDate,
        dueDate: payload.dueDate,
        paymentMethod: payload.paymentMethod,
        notes: payload.notes,
        discount: Number(payload.discount || 0),
        items: [
          {
            description: payload.description,
            quantity: Number(payload.quantity || 1),
            unitPrice: Number(payload.unitPrice || 0),
            vatRate: Number(payload.vatRate || 20)
          }
        ]
      })
      .subscribe({
        next: (response) => {
          if (response?.anomalyAlert) {
            const ratio = Number(response.anomalyAlert?.metadata?.ratio || 0);
            this.error = `Alerte IA: facture anormalement elevee detectee (${ratio.toFixed(2)}x la moyenne client).`;
          } else {
            this.error = '';
          }
          this.successMessage = this.isQuotePage ? 'Devis cree avec succes' : 'Facture creee avec succes';
          this.showForm = false;
          this.invoiceForm.patchValue({ description: '', quantity: 1, unitPrice: 0, vatRate: 20, discount: 0 });
          this.loadData();
        },
        error: () => {
          this.error = 'Création de facture impossible';
        }
      });
  }

  updateStatus(invoice: Invoice, status: InvoiceStatus): void {
    if (!this.currentTenant) return;
    this.invoiceService.updateStatus(invoice.id, this.currentTenant.tenantId, status).subscribe({
      next: () => {
        this.successMessage = `Statut mis a jour: ${status}`;
        this.error = '';
        this.loadData();
      },
      error: () => {
        this.error = 'Mise à jour du statut impossible';
      }
    });
  }

  deleteInvoice(invoice: Invoice): void {
    if (!this.currentTenant) return;
    if (!window.confirm(`Supprimer la facture ${invoice.invoiceNumber} ?`)) return;
    this.invoiceService.delete(invoice.id, this.currentTenant.tenantId).subscribe({
      next: () => {
        this.successMessage = 'Facture supprimee';
        this.error = '';
        this.loadData();
      },
      error: (err) => {
        this.error = err?.error?.error || 'Suppression impossible';
      }
    });
  }

  downloadPdf(invoice: Invoice): void {
    if (!this.currentTenant) return;
    this.invoiceService.downloadPdf(invoice.id, this.currentTenant.tenantId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${invoice.invoiceNumber}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.error = 'Generation PDF impossible';
      },
    });
  }

  sendInvoiceEmail(invoice: Invoice): void {
    if (!this.currentTenant) return;

    const initialEmail = (invoice.client?.email || '').trim();
    const enteredEmail = window.prompt('Adresse email destinataire :', initialEmail);
    if (enteredEmail === null) {
      return;
    }

    const recipientEmail = enteredEmail.trim();
    if (!recipientEmail) {
      this.error = 'Veuillez saisir une adresse email valide';
      this.successMessage = '';
      return;
    }

    this.invoiceService.sendEmail(invoice.id, this.currentTenant.tenantId, recipientEmail).subscribe({
      next: () => {
        this.error = '';
        this.successMessage = `Email envoye a ${recipientEmail}`;
        if (invoice.status === 'draft') {
          this.loadData();
        }
      },
      error: (err) => {
        const apiError = err?.error?.error as string | undefined;
        if (apiError === 'Email service not configured') {
          this.error = 'SMTP non configure. Renseignez SMTP_HOST, SMTP_PORT, SMTP_USER et SMTP_PASSWORD dans le backend.';
          this.successMessage = '';
          return;
        }

        this.error = apiError || 'Envoi email impossible';
        this.successMessage = '';
      },
    });
  }

  formatCurrency(value: number | string | null | undefined): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }
}
