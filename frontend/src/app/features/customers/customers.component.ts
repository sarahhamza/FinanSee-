import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { CustomerFormComponent } from './customer-form/customer-form.component';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  sector?: string;
  companySize?: string;
  paymentTermsDays?: number;
}

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomerFormComponent],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss'],
})
export class CustomersComponent implements OnInit, OnDestroy {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  loading = false;
  showFormModal = false;
  editingCustomer: Customer | null = null;

  // Filters
  searchTerm = '';
  selectedSector = '';
  selectedSize = '';

  private destroy$ = new Subject<void>();

  constructor(
    private service: ProductSupplierService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all customers
   */
  loadCustomers(): void {
    this.loading = true;
    this.service
      .getCustomers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (customers) => {
          this.customers = customers;
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading customers:', error);
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  /**
   * Apply filters to customers
   */
  applyFilters(): void {
    this.filteredCustomers = this.customers.filter((customer) => {
      let matches = true;

      // Search filter
      if (this.searchTerm) {
        const search = this.searchTerm.toLowerCase();
        matches =
          matches &&
          (customer.name.toLowerCase().includes(search) ||
            customer.email.toLowerCase().includes(search) ||
            (customer.phone ? customer.phone.includes(search) : false));
      }

      // Sector filter
      if (this.selectedSector) {
        matches = matches && customer.sector === this.selectedSector;
      }

      // Size filter
      if (this.selectedSize) {
        matches = matches && customer.companySize === this.selectedSize;
      }

      return matches;
    });

    this.cdr.detectChanges();
  }

  /**
   * Reset all filters
   */
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedSector = '';
    this.selectedSize = '';
    this.applyFilters();
  }

  /**
   * Open create/edit form
   */
  openForm(customer?: Customer): void {
    this.editingCustomer = customer || null;
    this.showFormModal = true;
  }

  /**
   * Handle customer saved
   */
  onCustomerSaved(): void {
    this.showFormModal = false;
    this.loadCustomers();
  }

  /**
   * Delete customer
   */
  deleteCustomer(customerId: string, event: Event): void {
    event.stopPropagation();

    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      this.service
        .deleteCustomer(customerId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            alert('Client supprimé avec succès');
            this.loadCustomers();
          },
          error: (error) => {
            console.error('Error deleting customer:', error);
            alert('Erreur lors de la suppression du client');
          },
        });
    }
  }

  /**
   * Get sector label
   */
  getSectorLabel(sector: string): string {
    const labels: { [key: string]: string } = {
      technology: '💻 Technologie',
      retail: '🛍️ Retail',
      manufacturing: '🏭 Fabrication',
      services: '🔧 Services',
      other: '📊 Autre',
    };
    return labels[sector] || sector;
  }

  /**
   * Get company size label
   */
  getCompanySizeLabel(size: string): string {
    const labels: { [key: string]: string } = {
      small: 'PME',
      medium: 'ETI',
      large: 'Grand Groupe',
    };
    return labels[size] || size;
  }
}
