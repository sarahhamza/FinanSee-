import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExpenseService } from '../services/expense.service';
import { ExpenseCategory } from '../models/expense.model';

@Component({
  selector: 'app-categories-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">🏷️ Gestion des Catégories</h1>
        <p class="text-gray-600">Créez et organisez vos catégories de dépenses</p>
      </div>

      <!-- Bouton initialiser par défaut -->
      <div class="mb-6">
        <button
          (click)="initializeDefaults()"
          class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          🚀 Initialiser catégories par défaut
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Formulaire de création/modification -->
        <div class="bg-white rounded-lg shadow-lg p-6" [class.border-2]="editingCategoryId" [class.border-blue-500]="editingCategoryId">
          <h2 class="text-xl font-semibold mb-6">
            {{ editingCategoryId ? '✏️ Modifier la Catégorie' : '➕ Nouvelle Catégorie' }}
          </h2>

          <form *ngIf="form" [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input
                type="text"
                formControlName="name"
                placeholder="Ex: Fournitures"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                formControlName="description"
                placeholder="Description de la catégorie"
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Couleur</label>
              <div class="flex gap-2">
                <input
                  type="color"
                  formControlName="color"
                  class="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                />
                <input
                  type="text"
                  formControlName="color"
                  class="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="#3B82F6"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Icône (optionnel)</label>
              <input
                type="text"
                formControlName="icon"
                placeholder="briefcase"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div class="flex items-center gap-2">
              <input
                type="checkbox"
                formControlName="isDefault"
                id="isDefault"
                class="rounded border-gray-300 cursor-pointer"
              />
              <label for="isDefault" class="text-sm font-medium text-gray-700 cursor-pointer">
                Catégorie par défaut
              </label>
            </div>

            <div class="space-y-2">
              <button
                type="submit"
                [disabled]="!form.valid"
                class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {{ (loading$ | async) ? (editingCategoryId ? 'Mise à jour...' : 'Création...') : (editingCategoryId ? '💾 Mettre à jour' : '✅ Créer') }}
              </button>

              <button
                *ngIf="editingCategoryId"
                type="button"
                (click)="cancelEdit()"
                class="w-full px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
              >
                ❌ Annuler
              </button>
            </div>
          </form>
        </div>

        <!-- Liste des catégories -->
        <div class="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-xl font-semibold mb-6">📋 Catégories</h2>

          <div *ngIf="!(loading$ | async)" class="space-y-3">
            <div
              *ngFor="let category of categories$ | async"
              class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div class="flex items-center gap-4 flex-1">
                <div
                  class="w-8 h-8 rounded-full"
                  [style.backgroundColor]="category.color"
                ></div>
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-900">{{ category.name }}</h3>
                  <p class="text-sm text-gray-600">{{ category.description }}</p>
                </div>
              </div>

              <div class="flex items-center gap-3">
                <span
                  *ngIf="category.isDefault"
                  class="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded"
                >
                  Par défaut
                </span>
                <button
                  (click)="editCategory(category)"
                  class="text-blue-600 hover:text-blue-800 font-medium text-sm"
                >
                  ✏️ Modifier
                </button>
                <button
                  (click)="deleteCategory(category.id)"
                  class="text-red-600 hover:text-red-800 font-medium text-sm"
                >
                  🗑️
                </button>
              </div>
            </div>

            <div *ngIf="!(categories$ | async)?.length" class="text-center py-8 text-gray-500">
              Aucune catégorie. Créez-en une ou initialisez les catégories par défaut.
            </div>
          </div>

          <div *ngIf="loading$ | async" class="text-center py-8">
            <div class="inline-block animate-spin text-3xl">⌛</div>
            <p class="mt-2 text-gray-600">Chargement...</p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CategoriesManagementComponent implements OnInit {
  form!: FormGroup;
  categories$ = this.expenseService.categories$;
  loading$ = this.expenseService.loading$;
  editingCategoryId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.expenseService.loadCategories();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(1)]],
      description: ['', Validators.maxLength(500)],
      color: ['#3B82F6', Validators.required],
      icon: [''],
      isDefault: [false],
    });
  }

  onSubmit(): void {
    if (!this.form || this.form.invalid) {
      console.warn('Formulaire invalide:', this.form?.errors);
      return;
    }

    if (this.editingCategoryId) {
      // Mode édition
      this.expenseService.updateCategory(this.editingCategoryId, this.form.value).subscribe({
        next: () => {
          alert('✅ Catégorie mise à jour');
          this.cancelEdit();
        },
        error: (err) => {
          console.error('Erreur mise à jour:', err);
          alert('❌ Erreur lors de la mise à jour');
        },
      });
    } else {
      // Mode création
      this.expenseService.createCategory(this.form.value).subscribe({
        next: () => {
          alert('✅ Catégorie créée');
          this.form.reset({ color: '#3B82F6', isDefault: false });
        },
        error: (err) => {
          console.error('Erreur création:', err);
          alert('❌ Erreur lors de la création');
        },
      });
    }
  }

  editCategory(category: ExpenseCategory): void {
    this.editingCategoryId = category.id;
    this.form.patchValue({
      name: category.name,
      description: category.description,
      color: category.color,
      icon: category.icon,
      isDefault: category.isDefault,
    });
    // Faire défiler vers le formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingCategoryId = null;
    this.form.reset({ color: '#3B82F6', isDefault: false });
  }

  deleteCategory(categoryId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette catégorie?')) {
      this.expenseService.deleteCategory(categoryId).subscribe({
        next: () => {
          alert('✅ Catégorie supprimée');
          if (this.editingCategoryId === categoryId) {
            this.cancelEdit();
          }
        },
        error: () => {
          alert('❌ Erreur lors de la suppression');
        },
      });
    }
  }

  initializeDefaults(): void {
    this.expenseService.initializeDefaultCategories().subscribe({
      next: () => {
        alert('✅ Catégories par défaut créées');
      },
      error: () => {
        alert('❌ Erreur');
      },
    });
  }
}
