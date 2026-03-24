import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductSupplierService } from '../../core/services/product-supplier.service';
import { Supplier, CreateSupplierDto } from '../../core/models/product-supplier.models';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <form (ngSubmit)="onSubmit()">
        <!-- Basic Info -->
        <div class="mb-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-700">Informations de base</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <label class="block text-sm font-medium mb-1">Catégorie *</label>
              <input
                type="text"
                [(ngModel)]="formData.category"
                name="category"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
          </div>
        </div>

        <!-- Contact Info -->
        <div class="mb-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-700">Contacts</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                [(ngModel)]="formData.email"
                name="email"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Téléphone</label>
              <input
                type="tel"
                [(ngModel)]="formData.phone"
                name="phone"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium mb-1">Adresse</label>
              <input
                type="text"
                [(ngModel)]="formData.address"
                name="address"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Ville</label>
              <input
                type="text"
                [(ngModel)]="formData.city"
                name="city"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Code Postal</label>
              <input
                type="text"
                [(ngModel)]="formData.postalCode"
                name="postalCode"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Pays</label>
              <input
                type="text"
                [(ngModel)]="formData.country"
                name="country"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">SIRET</label>
              <input
                type="text"
                [(ngModel)]="formData.siret"
                name="siret"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
          </div>
        </div>

        <!-- Payment Terms -->
        <div class="mb-6">
          <h3 class="text-lg font-semibold mb-4 text-gray-700">Conditions de Paiement</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Délai de Paiement (jours)</label>
              <input
                type="number"
                [(ngModel)]="formData.paymentTermsDays"
                name="paymentTermsDays"
                step="1"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Méthodes de Paiement</label>
              <input
                type="text"
                [(ngModel)]="formData.paymentMethods"
                name="paymentMethods"
                placeholder="ex: Virement, Carte bancaire"
                class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500">
            </div>
          </div>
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
export class SupplierFormComponent implements OnInit {
  @Input() supplier: Supplier | null = null;
  @Output() saved = new EventEmitter<Supplier>();
  @Output() cancelled = new EventEmitter<void>();

  formData: CreateSupplierDto = {
    name: '',
    category: '',
    email: undefined,
    phone: undefined,
    address: undefined,
    city: undefined,
    postalCode: undefined,
    country: undefined,
    siret: undefined,
    paymentTermsDays: undefined,
    paymentMethods: undefined
  };

  loading = false;

  constructor(private supplierService: ProductSupplierService) {}

  ngOnInit(): void {
    if (this.supplier) {
      this.formData = {
        name: this.supplier.name,
        category: this.supplier.category,
        email: this.supplier.email,
        phone: this.supplier.phone,
        address: this.supplier.address,
        city: this.supplier.city,
        postalCode: this.supplier.postalCode,
        country: this.supplier.country,
        siret: this.supplier.siret,
        paymentTermsDays: this.supplier.paymentTermsDays,
        paymentMethods: this.supplier.paymentMethods
      };
    }
  }

  onSubmit(): void {
    this.loading = true;

    const request = this.supplier
      ? this.supplierService.updateSupplier(this.supplier.id, this.formData as any)
      : this.supplierService.createSupplier(this.formData);

    request.subscribe({
      next: (supplier) => {
        this.loading = false;
        this.saved.emit(supplier);
      },
      error: (err) => {
        this.loading = false;
        console.error('Failed to save supplier', err);
        alert('Failed to save supplier: ' + (err.error?.error || 'Unknown error'));
      }
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
