import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { Product, CreateProductDto } from '../../core/models/product-supplier.models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductFormComponent } from "./product-form.component";

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule, ProductFormComponent],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  loading = false;
  error: string | null = null;
  
  // Filters
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  
  // Modal
  showForm = false;
  editingProduct: Product | null = null;
  
  // Import
  showImportModal = false;
  importFile: File | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(private productService: ProductSupplierService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;
    
    this.productService.getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (products) => {
          this.products = products;
          this.extractCategories();
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.error = 'Failed to load products';
          console.error(err);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  extractCategories(): void {
    const cats = new Set(this.products.map(p => p.category));
    this.categories = Array.from(cats).sort();
  }

  applyFilters(): void {
    this.filteredProducts = this.products.filter(product => {
      const matchesSearch = !this.searchTerm || 
        product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesCategory = !this.selectedCategory || product.category === this.selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  openForm(product?: Product): void {
    this.editingProduct = product || null;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProduct = null;
  }

  onProductSaved(product: Product): void {
    if (this.editingProduct) {
      const index = this.products.findIndex(p => p.id === product.id);
      if (index > -1) {
        this.products[index] = product;
      }
    } else {
      this.products.push(product);
    }
    
    this.extractCategories();
    this.applyFilters();
    this.closeForm();
  }

  deleteProduct(product: Product, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }

    this.productService.deleteProduct(product.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.products = this.products.filter(p => p.id !== product.id);
          this.applyFilters();
        },
        error: (err) => {
          console.error('Failed to delete product', err);
          alert('Failed to delete product');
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

  importProducts(): void {
    if (!this.importFile) {
      alert('Please select a file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        this.productService.importProducts(content)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response: any) => {
              alert(`Successfully imported ${response.count} products`);
              this.closeImportModal();
              this.loadProducts();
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

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }
}
