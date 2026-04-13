import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../services/expense.service';
import { Expense } from '../models/expense.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-expenses-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">📊 Mes Dépenses</h1>
        <p class="text-gray-600">Gérez et suivez vos dépenses en temps réel</p>
      </div>

      <!-- Actions -->
      <div class="mb-6 flex justify-between items-center">
        <div class="flex gap-4">
          <input
            type="text"
            placeholder="🔍 Rechercher..."
            (input)="onSearch($event)"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <select (change)="onFilterStatus($event)" class="px-4 py-2 border border-gray-300 rounded-lg">
            <option value="">Tout les statuts</option>
            <option value="pending">En attente</option>
            <option value="categorized">Catégorisée</option>
            <option value="validated">Validée</option>
            <option value="rejected">Rejetée</option>
          </select>
          <button
            (click)="onToggleAnomalies()"
            [class.bg-red-600]="showOnlyAnomalies"
            class="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            🚨 Anomalies {{ showOnlyAnomalies ? '(activé)' : '' }}
          </button>
        </div>
        <button
          routerLink="/expenses/create"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          ➕ Nouvelle Dépense
        </button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading$ | async" class="text-center py-8">
        <div class="inline-block animate-spin">⌛</div> Chargement...
      </div>

      <!-- Table des dépenses -->
      <div *ngIf="!(loading$ | async)" class="bg-white rounded-lg shadow-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Fournisseur</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Catégorie</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Montant</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Statut</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr
              *ngFor="let expense of expenses$ | async"
              [class.bg-red-50]="expense.hasAnomaly"
              class="hover:bg-gray-50 transition"
            >
              <td class="px-6 py-4 text-sm">
                {{ expense.expenseDate | date: 'dd/MM/yyyy' }}
              </td>
              <td class="px-6 py-4 text-sm font-medium">{{ expense.supplierName }}</td>
              <td class="px-6 py-4 text-sm">
                <span
                  [style.backgroundColor]="expense.category?.color"
                  class="px-3 py-1 rounded-full text-white text-xs font-medium"
                >
                  {{ expense.category?.name }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm font-semibold">{{ expense.amount | number: '1.2-2' }}€</td>
              <td class="px-6 py-4 text-sm">
                <span [ngSwitch]="expense.status" class="px-3 py-1 rounded-full text-xs font-semibold">
                  <span *ngSwitchCase="'pending'" class="bg-yellow-100 text-yellow-800">⏳ En attente</span>
                  <span *ngSwitchCase="'categorized'" class="bg-blue-100 text-blue-800">📝 Catégorisée</span>
                  <span *ngSwitchCase="'validated'" class="bg-green-100 text-green-800">✅ Validée</span>
                  <span *ngSwitchCase="'rejected'" class="bg-red-100 text-red-800">❌ Rejetée</span>
                </span>
                <span
                  *ngIf="expense.hasAnomaly"
                  class="ml-2 px-2 py-1 bg-orange-200 text-orange-800 rounded text-xs"
                >
                  🚨 Anomalie
                </span>
              </td>
              <td class="px-6 py-4 text-sm">
                <button
                  [routerLink]="['/expenses', expense.id]"
                  class="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Voir détails →
                </button>
              </td>
            </tr>
            <tr *ngIf="!(expenses$ | async)?.length" class="text-center">
              <td colspan="6" class="px-6 py-8 text-gray-500">Aucune dépense pour le moment</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class ExpensesListComponent implements OnInit {
  expenses$ = this.expenseService.expenses$;
  loading$ = this.expenseService.loading$;
  showOnlyAnomalies = false;
  currentStatus: string | undefined;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.expenseService.loadExpenses();
  }

  onSearch(event: Event): void {
    const searchTerm = (event.target as HTMLInputElement).value;
    this.expenseService.getExpenses({
      search: searchTerm,
      status: this.currentStatus,
      hasAnomaly: this.showOnlyAnomalies || undefined,
      limit: 100,
      offset: 0,
    }).subscribe();
  }

  onFilterStatus(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.currentStatus = status || undefined;
    this.expenseService.getExpenses({
      status: this.currentStatus,
      hasAnomaly: this.showOnlyAnomalies || undefined,
      limit: 100,
      offset: 0,
    }).subscribe();
  }

  onToggleAnomalies(): void {
    this.showOnlyAnomalies = !this.showOnlyAnomalies;
    this.expenseService.getExpenses({
      hasAnomaly: this.showOnlyAnomalies || undefined,
      status: this.currentStatus,
      limit: 100,
      offset: 0,
    }).subscribe();
  }
}
