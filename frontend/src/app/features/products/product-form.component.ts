import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { Product, CreateProductDto } from '../../core/models/product-supplier.models';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <form (ngSubmit)="onSubmit()">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nom *</label>
            <input
              type="text"
              [(ngModel)]="formData.name"
              name="name"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">SKU</label>
            <input
              type="text"
              [(ngModel)]="formData.sku"
              name="sku"
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Catégorie *</label>
            <input
              type="text"
              [(ngModel)]="formData.category"
              name="category"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Prix HT (€) *</label>
            <input
              type="number"
              [(ngModel)]="formData.priceHT"
              name="priceHT"
              step="0.01"
              min="0"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Taux TVA (%) *</label>
            <input
              type="number"
              [(ngModel)]="formData.vatRate"
              name="vatRate"
              step="0.01"
              min="0"
              max="100"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Marge (%)</label>
            <input
              type="number"
              [(ngModel)]="formData.margin"
              name="margin"
              step="0.01"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Quantité</label>
            <input
              type="number"
              [(ngModel)]="formData.quantity"
              name="quantity"
              step="1"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
          </div>
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium mb-1">Description</label>
          <textarea
            [(ngModel)]="formData.description"
            name="description"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"></textarea>
        </div>
        <div class="bg-blue-50 p-4 rounded mb-4 text-sm">
          <p class="font-medium mb-2">Prix TTC estimé:</p>
          <p class="text-lg font-bold">{{ calculatePriceTTC() | currency:'EUR' }}</p>
        </div>
        <div class="flex space-x-2 justify-end">
          <button
            type="button"
            (click)="onCancel()"
            class="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition">
            Annuler
          </button>
          <button
            type="submit"
            [disabled]="loading"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50">
            {{ loading ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class ProductFormComponent implements OnInit {
  @Input() product: Product | null = null;
  @Output() saved = new EventEmitter<Product>();
  @Output() cancelled = new EventEmitter<void>();

  formData: CreateProductDto = {
    name: '',
    category: '',
    priceHT: 0,
    vatRate: 20,
    description: undefined,
    sku: undefined,
    margin: undefined,
    quantity: undefined
  };

  loading = false;

  constructor(private productService: ProductSupplierService) {}

  ngOnInit(): void {
    if (this.product) {
      this.formData = {
        name: this.product.name,
        category: this.product.category,
        priceHT: this.product.priceHT,
        vatRate: this.product.vatRate,
        description: this.product.description,
        sku: this.product.sku,
        margin: this.product.margin,
        quantity: this.product.quantity
      };
    }
  }

  calculatePriceTTC(): number {
    return this.formData.priceHT * (1 + this.formData.vatRate / 100);
  }

  onSubmit(): void {
    this.loading = true;

    const request = this.product
      ? this.productService.updateProduct(this.product.id, this.formData as any)
      : this.productService.createProduct(this.formData);

    request.subscribe({
      next: (product) => {
        this.loading = false;
        this.saved.emit(product);
      },
      error: (err) => {
        this.loading = false;
        console.error('Failed to save product', err);
        alert('Failed to save product: ' + (err.error?.error || 'Unknown error'));
      }
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
