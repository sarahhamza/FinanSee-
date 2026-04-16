import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../services/expense.service';
import { ExpenseStatistics } from '../models/expense.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-expense-reporting',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">📊 Reporting & Statistiques</h1>
        <p class="text-gray-600">Vue d'ensemble de vos dépenses</p>
      </div>

      <!-- Sélecteur de période -->
      <div class="mb-8 bg-white rounded-lg p-6 shadow-md">
        <h3 class="text-lg font-semibold mb-4">Période</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
            <input
              type="date"
              #startDate
              (change)="loadStatistics()"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date de fin</label>
            <input
              type="date"
              #endDate
              (change)="loadStatistics()"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div class="flex items-end gap-2">
            <button
              (click)="setLastMonth()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Dernier mois
            </button>
            <button
              (click)="setLastYear()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Dernière année
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <!-- Total dépenses -->
        <div class="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 shadow-md">
          <div class="text-sm text-gray-700 mb-2">🔴 Total Dépenses</div>
          <div class="text-3xl font-bold text-red-600">{{ getTotalExpenses(stats) | number: '1.2-2' }}€</div>
          <div class="text-xs text-gray-600 mt-2">Tous les statuts</div>
        </div>

        <!-- Montant HT -->
        <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 shadow-md">
          <div class="text-sm text-gray-700 mb-2">🟢 Montant HT</div>
          <div class="text-3xl font-bold text-green-600">{{ getTotalHT(stats) | number: '1.2-2' }}€</div>
          <div class="text-xs text-gray-600 mt-2">Hors TVA</div>
        </div>

        <!-- TVA -->
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 shadow-md">
          <div class="text-sm text-gray-700 mb-2">🔵 TVA Total</div>
          <div class="text-3xl font-bold text-blue-600">{{ getTotalVAT(stats) | number: '1.2-2' }}€</div>
          <div class="text-xs text-gray-600 mt-2">TVA collectée</div>
        </div>

        <!-- Nombre de dépenses -->
        <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 shadow-md">
          <div class="text-sm text-gray-700 mb-2">🟣 Nombre</div>
          <div class="text-3xl font-bold text-purple-600">{{ getTotalCount(stats) }}</div>
          <div class="text-xs text-gray-600 mt-2">Transactions</div>
        </div>
      </div>

      <!-- Répartition par catégorie -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <!-- Tableau catégories -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-xl font-semibold mb-4">📁 Dépenses par Catégorie</h3>
          <table class="w-full text-sm">
            <thead class="border-b-2 border-gray-200">
              <tr>
                <th class="text-left py-2">Catégorie</th>
                <th class="text-right py-2">Nombre</th>
                <th class="text-right py-2">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr *ngFor="let cat of stats?.byCategory" class="hover:bg-gray-50">
                <td class="py-3">
                  <span class="px-3 py-1 rounded-full text-white text-xs font-medium" [style.backgroundColor]="getRandomColor()">
                    {{ cat['category']?.name || 'N/A' }}
                  </span>
                </td>
                <td class="text-right py-3">{{ cat['count'] }}</td>
                <td class="text-right py-3 font-semibold">{{ cat['totalAmount'] | number: '1.2-2' }}€</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Statut des dépenses -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-xl font-semibold mb-4">📊 Statut des Dépenses</h3>
          <div class="space-y-4">
            <div *ngFor="let statusItem of stats?.overall" class="flex items-center gap-4">
              <div class="flex-1">
                <div class="flex justify-between mb-2">
                  <span class="text-sm font-medium capitalize">{{ statusItem['status'] }}</span>
                  <span class="text-sm text-gray-600">{{ statusItem['count'] }} dépenses</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div
                    class="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                    [style.width.%]="getStatusPercentage(statusItem['count'])"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tableau anomalies -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-xl font-semibold mb-4">🚨 Anomalies par Sévérité</h3>
        <table class="w-full text-sm">
          <thead class="border-b-2 border-gray-200">
            <tr>
              <th class="text-left py-2">Sévérité</th>
              <th class="text-right py-2">Nombre</th>
              <th class="text-right py-2">Pourcentage</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr *ngFor="let anomaly of stats?.anomalies" class="hover:bg-gray-50">
              <td class="py-3">
                <span [ngSwitch]="anomaly['severity']" class="px-3 py-1 rounded-full text-xs font-semibold">
                  <span *ngSwitchCase="'critical'" class="bg-red-100 text-red-800">🔴 Critique</span>
                  <span *ngSwitchCase="'high'" class="bg-orange-100 text-orange-800">🟠 Élevée</span>
                  <span *ngSwitchCase="'medium'" class="bg-yellow-100 text-yellow-800">🟡 Moyenne</span>
                  <span *ngSwitchCase="'low'" class="bg-green-100 text-green-800">🟢 Basse</span>
                </span>
              </td>
              <td class="text-right py-3">{{ anomaly['count'] }}</td>
              <td class="text-right py-3 font-semibold">
                {{ getTotalAnomaliesPercentage(anomaly['count']) | number: '1.0-1' }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Export buttons -->
      <div class="mt-8 flex gap-4">
        <button class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          📥 Exporter en PDF
        </button>
        <button class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          📥 Exporter en Excel
        </button>
      </div>
    </div>
  `,
})
export class ExpenseReportingComponent implements OnInit {
  stats: ExpenseStatistics | null = null;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.expenseService.getStatistics().subscribe({
      next: (stats: any) => {
        console.log('✅ Statistiques reçues:', stats);
        this.stats = stats;
      },
      error: (err) => {
        console.error('❌ Erreur statistiques:', err);
      },
    });
  }

  setLastMonth(): void {
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth() - 1, 1);
    this.expenseService.getStatistics(start, end).subscribe({
      next: (stats: any) => {
        console.log('✅ Statistiques mois reçues:', stats);
        this.stats = stats;
      },
      error: (err) => {
        console.error('❌ Erreur statistiques mois:', err);
      },
    });
  }

  setLastYear(): void {
    const end = new Date();
    const start = new Date(end.getFullYear() - 1, 0, 1);
    this.expenseService.getStatistics(start, end).subscribe({
      next: (stats: any) => {
        console.log('✅ Statistiques année reçues:', stats);
        this.stats = stats;
      },
      error: (err) => {
        console.error('❌ Erreur statistiques année:', err);
      },
    });
  }

  getTotalExpenses(stats: ExpenseStatistics | null): number {
    if (!stats?.overall) return 0;
    return (stats.overall as any[]).reduce((sum, item) => sum + parseFloat(item.totalAmount || 0), 0);
  }

  getTotalHT(stats: ExpenseStatistics | null): number {
    if (!stats?.overall) return 0;
    return (stats.overall as any[]).reduce((sum, item) => sum + parseFloat(item.totalHT || 0), 0);
  }

  getTotalVAT(stats: ExpenseStatistics | null): number {
    if (!stats?.overall) return 0;
    return (stats.overall as any[]).reduce((sum, item) => sum + parseFloat(item.totalVAT || 0), 0);
  }

  getTotalCount(stats: ExpenseStatistics | null): number {
    if (!stats?.overall) return 0;
    return (stats.overall as any[]).reduce((sum, item) => sum + parseInt(item.count || 0), 0);
  }

  getStatusPercentage(count: number): number {
    const total = this.getTotalCount(this.stats);
    return total > 0 ? (count / total) * 100 : 0;
  }

  getTotalAnomaliesPercentage(count: number): number {
    if (!this.stats?.anomalies) return 0;
    const total = (this.stats.anomalies as any[]).reduce((sum, item) => sum + parseInt(item.count || 0), 0);
    return total > 0 ? (count / total) * 100 : 0;
  }

  getRandomColor(): string {
    const colors = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}
