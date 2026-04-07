import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InvoiceService, Invoice } from '../../core/services/invoice.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesComponent implements OnInit, OnDestroy {
  invoices: Invoice[] = [];
  error: string | null = null;
  
  search = '';
  selectedStatus: string = '';
  
  private destroy$ = new Subject<void>();
  
  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'draft', label: 'Brouillon' },
    { value: 'confirmed', label: 'Confirmé' },
    { value: 'sent', label: 'Envoyé' },
    { value: 'paid', label: 'Payé' },
    { value: 'partially_paid', label: 'Partiellement payé' },
    { value: 'overdue', label: 'Dépassé' },
    { value: 'cancelled', label: 'Annulé' }
  ];

  constructor(
    private invoiceService: InvoiceService,
    private router: Router,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('[InvoicesComponent] ngOnInit called');
    this.loadInvoices();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigateToAlerts(): void {
    this.router.navigate(['/invoices/alerts/view']);
  }

  loadInvoices(): void {
    console.log('[InvoicesComponent] loadInvoices called', 'search:', this.search, 'status:', this.selectedStatus);
    this.error = null;
    
    const filters: any = {};
    if (this.search) filters.search = this.search;
    if (this.selectedStatus) filters.status = this.selectedStatus;

    console.log('[InvoicesComponent] Filters:', filters);
    
    this.invoiceService.getInvoices(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (invoices) => {
          console.log('[InvoicesComponent] ✅ Invoices loaded:', invoices.length, 'items');
          this.invoices = invoices;
          this.changeDetectorRef.markForCheck();
        },
        error: (error) => {
          console.error('[InvoicesComponent] ❌ Error loading invoices:', error);
          this.error = 'Erreur lors du chargement des factures';
          this.changeDetectorRef.markForCheck();
        }
      });
  }

  onSearch(): void {
    this.loadInvoices();
  }

  onStatusChange(): void {
    this.loadInvoices();
  }

  viewInvoice(invoiceId: string): void {
    this.router.navigate(['/invoices', invoiceId]);
  }

  /**
   * Delete invoice (only for draft invoices)
   */
  deleteInvoice(invoice: Invoice, event: Event): void {
    event.stopPropagation();

    if (invoice.status !== 'draft') {
      alert('Only draft invoices can be deleted');
      return;
    }

    if (confirm('Are you sure you want to delete this invoice?')) {
      this.invoiceService
        .deleteInvoice(invoice.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            alert('Invoice deleted successfully');
            this.loadInvoices();
          },
          error: (error) => {
            console.error('Error deleting invoice:', error);
            alert('Error deleting invoice');
          },
        });
    }
  }

  getStatusLabel(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.label : status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'draft': 'status-draft',
      'confirmed': 'status-confirmed',
      'sent': 'status-sent',
      'paid': 'status-paid',
      'partially_paid': 'status-partial',
      'overdue': 'status-overdue',
      'cancelled': 'status-cancelled'
    };
    return statusClasses[status] || 'status-default';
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
}
