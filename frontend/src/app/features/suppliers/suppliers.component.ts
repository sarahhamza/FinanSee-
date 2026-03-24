import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { Supplier, CreateSupplierDto } from '../../core/models/product-supplier.models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SupplierFormComponent } from "./supplier-form.component";

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule, SupplierFormComponent],
  templateUrl: './suppliers.component.html',
  styleUrls: ['./suppliers.component.scss']
})
export class SuppliersComponent implements OnInit, OnDestroy {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  loading = false;
  error: string | null = null;
  
  // Filters
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  
  // Modal
  showForm = false;
  editingSupplier: Supplier | null = null;
  
  // Import
  showImportModal = false;
  importFile: File | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(private supplierService: ProductSupplierService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadSuppliers(): void {
    this.loading = true;
    this.error = null;
    
    this.supplierService.getSuppliers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (suppliers) => {
          this.suppliers = suppliers;
          this.extractCategories();
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.error = 'Failed to load suppliers';
          console.error(err);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  extractCategories(): void {
    const cats = new Set(this.suppliers.map(s => s.category));
    this.categories = Array.from(cats).sort();
  }

  applyFilters(): void {
    this.filteredSuppliers = this.suppliers.filter(supplier => {
      const matchesSearch = !this.searchTerm || 
        supplier.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.siret?.includes(this.searchTerm);
      
      const matchesCategory = !this.selectedCategory || supplier.category === this.selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  openForm(supplier?: Supplier): void {
    this.editingSupplier = supplier || null;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingSupplier = null;
  }

  onSupplierSaved(supplier: Supplier): void {
    if (this.editingSupplier) {
      const index = this.suppliers.findIndex(s => s.id === supplier.id);
      if (index > -1) {
        this.suppliers[index] = supplier;
      }
    } else {
      this.suppliers.push(supplier);
    }
    
    this.extractCategories();
    this.applyFilters();
    this.closeForm();
  }

  deleteSupplier(supplier: Supplier, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete "${supplier.name}"?`)) {
      return;
    }

    this.supplierService.deleteSupplier(supplier.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.suppliers = this.suppliers.filter(s => s.id !== supplier.id);
          this.applyFilters();
        },
        error: (err) => {
          console.error('Failed to delete supplier', err);
          alert('Failed to delete supplier');
        }
      });
  }

  openImportModal(): void {
    this.showImportModal = true;
    this.importFile = null;
  }

  closeImportModal(): void {
    this.showImportModal = false;
    this.importFile = null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.importFile = input.files[0];
    }
  }

  importSuppliers(): void {
    if (!this.importFile) {
      alert('Please select a file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        this.supplierService.importSuppliers(content)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response: any) => {
              alert(`Successfully imported ${response.count} suppliers`);
              this.closeImportModal();
              this.loadSuppliers();
            },
            error: (err) => {
              console.error('Import failed', err);
              const errorMsg = err.error?.details?.join('\n') || err.error?.error || 'Import failed';
              alert(`Import failed:\n${errorMsg}`);
            }
          });
      } catch (error) {
        alert('Failed to read file');
      }
    };
    reader.readAsText(this.importFile);
  }

  getEvaluationColor(score: number | undefined): string {
    if (!score) return 'text-gray-500';
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  }
}
