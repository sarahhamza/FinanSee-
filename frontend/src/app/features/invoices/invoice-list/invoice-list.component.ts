import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { InvoiceService } from '../../../core/services/invoice.service';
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
  showForm = false;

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
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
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
          this.invoices = response.invoices;
        },
        error: () => {
          this.error = 'Impossible de charger les factures';
        }
      });

    this.invoiceService.getStats(this.currentTenant.tenantId).subscribe({
      next: (stats) => (this.stats = stats)
    });
  }

  createInvoice(): void {
    if (!this.currentTenant || !this.invoiceForm.value.clientId || !this.invoiceForm.value.description) return;

    const payload = this.invoiceForm.getRawValue();
    this.invoiceService
      .create(this.currentTenant.tenantId, {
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
        next: () => {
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
      next: () => this.loadData(),
      error: () => {
        this.error = 'Mise à jour du statut impossible';
      }
    });
  }

  deleteInvoice(invoice: Invoice): void {
    if (!this.currentTenant) return;
    if (!window.confirm(`Supprimer la facture ${invoice.invoiceNumber} ?`)) return;
    this.invoiceService.delete(invoice.id, this.currentTenant.tenantId).subscribe({
      next: () => this.loadData(),
      error: (err) => {
        this.error = err?.error?.error || 'Suppression impossible';
      }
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
