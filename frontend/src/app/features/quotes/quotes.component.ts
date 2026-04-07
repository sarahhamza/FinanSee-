import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { QuoteFormComponent } from './quote-form/quote-form.component';
import { SendEmailComponent } from './send-email/send-email.component';
import { ConvertToInvoiceComponent } from './convert-to-invoice/convert-to-invoice.component';

interface Quote {
  id: string;
  quoteNumber: string;
  customer: { id: string; name: string; email: string };
  status: string;
  issueDate: Date;
  validUntilDate: Date;
  totalTTC: number;
  totalHT: number;
}

@Component({
  selector: 'app-quotes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, QuoteFormComponent, SendEmailComponent, ConvertToInvoiceComponent],
  templateUrl: './quotes.component.html',
  styleUrls: ['./quotes.component.scss'],
})
export class QuotesComponent implements OnInit, OnDestroy {
  quotes: Quote[] = [];
  filteredQuotes: Quote[] = [];
  loading = false;
  showFormModal = false;
  showEmailModal = false;
  showConvertModal = false;
  selectedQuote: Quote | null = null;
  editingQuote: Quote | null = null;

  // Filters
  searchText = '';
  statusFilter = '';
  selectedCustomerId = '';

  private destroy$ = new Subject<void>();

  // Status badge styles
  statusStyles: { [key: string]: string } = {
    draft: 'bg-gray-100 text-gray-800',
    confirmed: 'bg-blue-100 text-blue-800',
    sent: 'bg-purple-100 text-purple-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-red-200 text-red-900',
  };

  constructor(
    private productSupplierService: ProductSupplierService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadQuotes();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all quotes
   */
  loadQuotes(): void {
    this.loading = true;
    this.productSupplierService
      .getQuotes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (quotes) => {
          this.quotes = quotes;
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading quotes:', error);
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  /**
   * Apply filters to quotes
   */
  applyFilters(): void {
    this.filteredQuotes = this.quotes.filter((quote) => {
      let matches = true;

      // Search filter
      if (this.searchText) {
        const search = this.searchText.toLowerCase();
        matches =
          matches &&
          (quote.quoteNumber.toLowerCase().includes(search) ||
            quote.customer?.name?.toLowerCase().includes(search) ||
            quote.customer?.email?.toLowerCase().includes(search));
      }

      // Status filter
      if (this.statusFilter) {
        matches = matches && quote.status === this.statusFilter;
      }

      // Customer filter
      if (this.selectedCustomerId) {
        matches = matches && quote.customer?.id === this.selectedCustomerId;
      }

      return matches;
    });

    this.cdr.detectChanges();
  }

  /**
   * Open create quote form
   */
  openCreateForm(): void {
    this.editingQuote = null;
    this.showFormModal = true;
  }

  /**
   * Open edit form
   */
  openEditForm(quote: Quote): void {
    if (quote.status === 'draft') {
      this.editingQuote = quote;
      this.showFormModal = true;
    } else {
      alert('Only draft quotes can be edited');
    }
  }

  /**
   * Handle quote form submission
   */
  onQuoteFormSubmitted(createdOrUpdated: boolean): void {
    this.showFormModal = false;
    if (createdOrUpdated) {
      this.loadQuotes();
    }
  }

  /**
   * Open email modal
   */
  openSendEmail(quote: Quote): void {
    this.selectedQuote = quote;
    this.showEmailModal = true;
  }

  /**
   * Handle email sent
   */
  onEmailSent(sent: boolean): void {
    this.showEmailModal = false;
    if (sent) {
      this.loadQuotes();
    }
  }

  /**
   * Open convert to invoice modal
   */
  openConvertToInvoice(quote: Quote): void {
    if (quote.status !== 'confirmed') {
      alert('Only confirmed quotes can be converted to invoice');
      return;
    }
    this.selectedQuote = quote;
    this.showConvertModal = true;
  }

  /**
   * Handle conversion
   */
  onConvertedToInvoice(converted: boolean): void {
    this.showConvertModal = false;
    if (converted) {
      this.loadQuotes();
    }
  }

  /**
   * Confirm quote
   */
  confirmQuote(quote: Quote): void {
    if (confirm('Are you sure you want to confirm this quote?')) {
      this.productSupplierService
        .confirmQuote(quote.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            alert('Quote confirmed successfully');
            this.loadQuotes();
          },
          error: (error) => {
            console.error('Error confirming quote:', error);
            alert('Error confirming quote');
          },
        });
    }
  }

  /**
   * Delete quote
   */
  deleteQuote(quote: Quote, event: Event): void {
    event.stopPropagation();

    if (quote.status !== 'draft') {
      alert('Only draft quotes can be deleted');
      return;
    }

    if (confirm('Are you sure you want to delete this quote?')) {
      this.productSupplierService
        .deleteQuote(quote.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            alert('Quote deleted successfully');
            this.loadQuotes();
          },
          error: (error) => {
            console.error('Error deleting quote:', error);
            alert('Error deleting quote');
          },
        });
    }
  }

  /**
   * Archive quote (mark as archived after confirmation)
   */
  archiveQuote(quote: Quote, event: Event): void {
    event.stopPropagation();

    if (quote.status !== 'confirmed') {
      alert('Only confirmed quotes can be archived');
      return;
    }

    if (confirm('Archive this confirmed quote?')) {
      this.productSupplierService
        .archiveQuote(quote.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            alert('Quote archived successfully');
            this.loadQuotes();
          },
          error: (error) => {
            console.error('Error archiving quote:', error);
            alert('Error archiving quote');
          },
        });
    }
  }

  /**
   * Format date
   */
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR');
  }

  /**
   * Format currency
   */
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      draft: 'Brouillon',
      confirmed: 'Confirmé',
      sent: 'Envoyé',
      accepted: 'Accepté',
      rejected: 'Rejeté',
      cancelled: 'Annulé',
    };
    return labels[status] || status;
  }
}
