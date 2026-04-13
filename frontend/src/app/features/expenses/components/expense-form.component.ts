import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ExpenseService } from '../services/expense.service';
import { ExpenseCategory } from '../models/expense.model';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-3xl mx-auto p-6">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">📝 Nouvelle Dépense</h1>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="bg-white rounded-lg shadow-lg p-8">
        <!-- Fournisseur & Catégorie -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Fournisseur *</label>
            <input
              type="text"
              formControlName="supplierName"
              placeholder="Saisir le nom du fournisseur"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p class="text-red-500 text-sm mt-1" *ngIf="form.get('supplierName')?.touched && form.get('supplierName')?.errors">
              Le fournisseur est obligatoire
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Catégorie *</label>
            <select
              formControlName="categoryId"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Sélectionner une catégorie --</option>
              <option *ngFor="let cat of categories$ | async as categories" [value]="cat.id">
                <span [style.backgroundColor]="cat.color" class="inline-block mr-2 w-2 h-2 rounded-full"></span>
                {{ cat.name }}
              </option>
            </select>
            <p class="text-red-500 text-sm mt-1" *ngIf="form.get('categoryId')?.touched && form.get('categoryId')?.errors">
              La catégorie est obligatoire
            </p>
          </div>
        </div>

        <!-- Montants -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Montant HT (€) *</label>
            <input
              type="number"
              formControlName="amountHT"
              placeholder="0.00"
              (input)="calculateTotal()"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">TVA (%)</label>
            <input
              type="number"
              formControlName="vatRate"
              placeholder="20"
              (input)="calculateTotal()"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              step="0.5"
              min="0"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Montant TTC (€)</label>
            <div class="px-4 py-2 bg-gray-100 rounded-lg font-semibold">
              {{ calculateTTC() | number: '1.2-2' }}
            </div>
          </div>
        </div>

        <!-- Date & Référence -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date *</label>
            <input
              type="date"
              formControlName="expenseDate"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Référence</label>
            <input
              type="text"
              formControlName="reference"
              placeholder="Numéro de facture, quittance..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Description -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            formControlName="description"
            placeholder="Détails supplémentaires..."
            rows="3"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

        <!-- Actions -->
        <div class="flex gap-4">
          <button
            type="submit"
            [disabled]="form.invalid || (loading$ | async)"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {{ (loading$ | async) ? 'Création en cours...' : '✅ Créer la dépense' }}
          </button>
          <button
            type="button"
            routerLink="/expenses"
            class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  `,
})
export class ExpenseFormComponent implements OnInit {
  form!: FormGroup;
  categories$ = this.expenseService.categories$;
  loading$ = this.expenseService.loading$;

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      supplierName: ['', Validators.required],
      categoryId: ['', Validators.required],
      amountHT: [0, [Validators.required, Validators.min(0.01)]],
      vatRate: [20, Validators.min(0)],
      expenseDate: [new Date().toISOString().split('T')[0], Validators.required],
      reference: [''],
      description: [''],
    });
  }

  loadCategories(): void {
    this.expenseService.loadCategories();
  }

  calculateTotal(): void {
    // Déclenche le recalcul du total TTC
    this.form.updateValueAndValidity();
  }

  calculateTTC(): number {
    const amountHT = this.form.get('amountHT')?.value || 0;
    const vatRate = this.form.get('vatRate')?.value || 0;
    return amountHT + amountHT * (vatRate / 100);
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const expense = {
      ...this.form.value,
      expenseDate: new Date(this.form.get('expenseDate')?.value),
    };

    this.expenseService.createExpense(expense).subscribe({
      next: (): void => {
        alert('✅ Dépense créée avec succès');
        this.form.reset();
      },
      error: (err: any): void => {
        alert('❌ Erreur lors de la création');
        console.error(err);
      },
    });
  }
}
