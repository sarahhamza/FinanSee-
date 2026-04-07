import { Component, OnInit, Input, Output, EventEmitter, OnDestroy , ChangeDetectorRef } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductSupplierService } from '../../../core/services/product-supplier.service';

interface QuoteItem {
  productId?: string;
  description: string;
  quantity: number;
  unit?: string;
  priceHT: number;
  vatRate?: number;
}

interface Product {
  id: string;
  name: string;
  priceHT: number;
  vatRate: number;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}

interface Quote {
  id?: string;
  customerId?: string;
  validUntilDate?: Date;
  items?: QuoteItem[];
  notes?: string;
  internalNotes?: string;
  status?: string;
}

@Component({
  selector: 'app-quote-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quote-form.component.html',
  styleUrls: ['./quote-form.component.scss'],
})
export class QuoteFormComponent implements OnInit, OnDestroy {
  @Input() editingQuote: Quote | null = null;
  @Output() submitted = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();

  loading = false;
  submitting = false;

  // Form data
  selectedCustomerId = '';
  validUntilDate = '';
  items: QuoteItem[] = [];
  notes = '';
  internalNotes = '';

  // Dropdowns
  customers: Customer[] = [];
  products: Product[] = [];

  // Calculations
  totalHT = 0;
  totalTVA = 0;
  totalTTC = 0;

  private destroy$ = new Subject<void>();

  constructor(private productSupplierService: ProductSupplierService,  private changeDetectorRef: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.loadProducts();

    // If editing, load existing data
    if (this.editingQuote) {
      this.loadEditingData();
    } else {
      // For new quotes, set default valid until date (30 days from now)
      const date = new Date();
      date.setDate(date.getDate() + 30);
      this.validUntilDate = this.formatDateForInput(date);
      this.addItem(); // Add empty item row
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load customers
   */
  loadCustomers(): void {
    this.productSupplierService
      .getCustomers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (customers) => {
          this.customers = customers;
          this.changeDetectorRef.markForCheck();
        },
        error: (error) => {
          console.error('Error loading customers:', error);
        },
      });
  }

  /**
   * Load products
   */
  loadProducts(): void {
    this.productSupplierService
      .getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (products) => {
          this.products = products;
          this.changeDetectorRef.markForCheck();
        },
        error: (error) => {
          console.error('Error loading products:', error);
        },
      });
  }

  /**
   * Load existing quote data
   */
  loadEditingData(): void {
    if (!this.editingQuote) return;

    this.productSupplierService
      .getQuote(this.editingQuote.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (quote: any) => {
          this.selectedCustomerId = quote.customerId;
          this.validUntilDate = this.formatDateForInput(new Date(quote.validUntilDate));
          this.items = quote.quoteItems || [];
          this.notes = quote.notes || '';
          this.internalNotes = quote.internalNotes || '';
          this.calculateTotals();
          this.changeDetectorRef.markForCheck();
        },
        error: (error) => {
          console.error('Error loading quote:', error);
        },
      });
  }

  /**
   * Add new item row
   */
  addItem(): void {
    this.items.push({
      productId: '',
      description: '',
      quantity: 1,
      unit: 'unit',
      priceHT: 0,
      vatRate: 20,
    });
  }

  /**
   * Remove item row
   */
  removeItem(index: number): void {
    this.items.splice(index, 1);
    this.calculateTotals();
  }

  /**
   * Product selected from dropdown
   */
  onProductSelected(index: number, productId: string): void {
    const product = this.products.find((p) => p.id === productId);
    if (product) {
      this.items[index].description = product.name;
      this.items[index].priceHT = product.priceHT;
      this.items[index].vatRate = product.vatRate;
      this.calculateTotals();
    }
  }

  /**
   * Calculate item total and form totals
   */
  calculateTotals(): void {
    let ht = 0;
    let tva = 0;

    this.items.forEach((item) => {
      const itemHT = Number(item.quantity) * Number(item.priceHT);
      ht += itemHT;

      const itemTVA = itemHT * ((Number(item.vatRate) || 20) / 100);
      tva += itemTVA;
    });

    this.totalHT = parseFloat(ht.toFixed(2));
    this.totalTVA = parseFloat(tva.toFixed(2));
    this.totalTTC = parseFloat((this.totalHT + this.totalTVA).toFixed(2));
  }

  /**
   * Track item changes
   */
  onItemChange(): void {
    this.calculateTotals();
  }

  /**
   * Submit form
   */
  async submit(): Promise<void> {
    // Validation
    if (!this.selectedCustomerId) {
      alert('Please select a customer');
      return;
    }

    if (!this.validUntilDate) {
      alert('Please set valid until date');
      return;
    }

    if (this.items.length === 0) {
      alert('Please add at least one item');
      return;
    }

    // Validate items
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (!item.description || item.quantity <= 0 || item.priceHT <= 0) {
        alert(`Item ${i + 1} is invalid`);
        return;
      }
    }

    this.submitting = true;

    try {
      const payload = {
        customerId: this.selectedCustomerId,
        validUntilDate: this.validUntilDate,
        items: this.items,
        notes: this.notes,
        internalNotes: this.internalNotes,
      };

      if (this.editingQuote?.id) {
        // Update existing quote
        await this.productSupplierService
          .updateQuote(this.editingQuote.id, payload)
          .pipe(takeUntil(this.destroy$))
          .toPromise();
        alert('Quote updated successfully');
      } else {
        // Create new quote
        await this.productSupplierService
          .createQuote(payload)
          .pipe(takeUntil(this.destroy$))
          .toPromise();
        alert('Quote created successfully');
      }

      this.submitted.emit(true);
    } catch (error) {
      console.error('Error submitting quote:', error);
      alert('Error saving quote');
    } finally {
      this.submitting = false;
    }
  }

  /**
   * Close modal
   */
  close(): void {
    this.closed.emit();
  }

  /**
   * Format date for input
   */
  private formatDateForInput(date: Date): string {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  /**
   * Get customer name
   */
  getCustomerName(customerId: string): string {
    const customer = this.customers.find((c) => c.id === customerId);
    return customer ? customer.name : '';
  }

  /**
   * Get product name
   */
  getProductName(productId: string): string {
    const product = this.products.find((p) => p.id === productId);
    return product ? product.name : '';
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
}
