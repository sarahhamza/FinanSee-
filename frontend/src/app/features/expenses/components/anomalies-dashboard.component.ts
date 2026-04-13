import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../services/expense.service';
import { ExpenseAnomaly } from '../models/expense.model';

@Component({
  selector: 'app-anomalies-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">🚨 Détection d'Anomalies par IA</h1>
        <p class="text-gray-600">Identifiez les dépenses anormales automatiquement</p>
      </div>

      <!-- Statistiques -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 shadow-md">
          <div class="text-3xl font-bold text-red-600">{{ totalAnomalies }}</div>
          <div class="text-sm text-gray-700">Anomalies détectées</div>
        </div>
        <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 shadow-md">
          <div class="text-3xl font-bold text-orange-600">{{ criticalAnomalies }}</div>
          <div class="text-sm text-gray-700">Critiques</div>
        </div>
        <div class="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 shadow-md">
          <div class="text-3xl font-bold text-yellow-600">{{ highAnomalies }}</div>
          <div class="text-sm text-gray-700">Élevées</div>
        </div>
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 shadow-md">
          <button
            (click)="runDetection()"
            [disabled]="isDetecting"
            class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {{ isDetecting ? '⌛ Détection...' : '🔄 Lancer détection' }}
          </button>
        </div>
      </div>

      <!-- Filtres -->
      <div class="mb-6 flex gap-4">
        <select (change)="filterBySeverity($event)" class="px-4 py-2 border border-gray-300 rounded-lg">
          <option value="">Toutes les sévérités</option>
          <option value="critical">Critique</option>
          <option value="high">Élevée</option>
          <option value="medium">Moyenne</option>
          <option value="low">Basse</option>
        </select>
        <select (change)="filterByType($event)" class="px-4 py-2 border border-gray-300 rounded-lg">
          <option value="">Tous les types</option>
          <option value="supplier_outlier">Anomalie fournisseur</option>
          <option value="category_outlier">Anomalie catégorie</option>
          <option value="unusual_timing">Timing anormal</option>
          <option value="duplicate_pattern">Motif de doublon</option>
        </select>
      </div>

      <!-- Liste des anomalies -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div *ngIf="!(loading$ | async)" class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-100">
              <tr>
                <th class="px-6 py-3 text-left text-sm font-semibold">Dépense</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Type</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Sévérité</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Score</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Description</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr *ngFor="let anomaly of anomalies$ | async" class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm font-medium">
                  {{ anomaly.expense?.supplierName }}<br />
                  <span class="text-xs text-gray-500">{{ anomaly.expense?.amount }}€</span>
                </td>
                <td class="px-6 py-4 text-sm">
                  <span [ngSwitch]="anomaly.type" class="px-2 py-1 rounded text-xs font-semibold">
                    <span *ngSwitchCase="'supplier_outlier'" class="bg-purple-100 text-purple-800">
                      🏢 Fournisseur
                    </span>
                    <span *ngSwitchCase="'category_outlier'" class="bg-blue-100 text-blue-800">
                      📁 Catégorie
                    </span>
                    <span *ngSwitchCase="'unusual_timing'" class="bg-green-100 text-green-800">
                      ⏰ Timing
                    </span>
                    <span *ngSwitchCase="'duplicate_pattern'" class="bg-indigo-100 text-indigo-800">
                      🔄 Doublon
                    </span>
                  </span>
                </td>
                <td class="px-6 py-4 text-sm">
                  <span [ngSwitch]="anomaly.severity" class="px-3 py-1 rounded-full text-xs font-semibold">
                    <span *ngSwitchCase="'critical'" class="bg-red-100 text-red-800">🔴 Critique</span>
                    <span *ngSwitchCase="'high'" class="bg-orange-100 text-orange-800">🟠 Élevée</span>
                    <span *ngSwitchCase="'medium'" class="bg-yellow-100 text-yellow-800">🟡 Moyenne</span>
                    <span *ngSwitchCase="'low'" class="bg-green-100 text-green-800">🟢 Basse</span>
                  </span>
                </td>
                <td class="px-6 py-4 text-sm font-semibold">
                  <div class="flex items-center">
                    <div class="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        class="h-2 rounded-full"
                        [style.width.%]="anomaly.score * 100"
                        [class]="
                          anomaly.score > 0.8
                            ? 'bg-red-600'
                            : anomaly.score > 0.6
                              ? 'bg-orange-500'
                              : 'bg-yellow-500'
                        "
                      ></div>
                    </div>
                    {{ (anomaly.score * 100).toFixed(0) }}%
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ anomaly.description }}
                </td>
                <td class="px-6 py-4 text-sm">
                  <button
                    (click)="markAsFalsePositive(anomaly)"
                    class="text-green-600 hover:text-green-800 font-medium text-xs"
                  >
                    ✅ Faux positif
                  </button>
                </td>
              </tr>
              <tr *ngIf="!(anomalies$ | async)?.length">
                <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                  ✨ Aucune anomalie détectée - Bravo!
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="loading$ | async" class="text-center py-8">
          <div class="inline-block animate-spin text-3xl">⌛</div>
          <p class="mt-2 text-gray-600">Chargement des anomalies...</p>
        </div>
      </div>
    </div>
  `,
})
export class AnomaliesDashboardComponent implements OnInit {
  anomalies$ = this.expenseService.anomalies$;
  loading$ = this.expenseService.loading$;
  isDetecting = false;

  totalAnomalies = 0;
  criticalAnomalies = 0;
  highAnomalies = 0;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.loadAnomalies();
  }

  loadAnomalies(): void {
    this.expenseService.loadAnomalies();
  }

  runDetection(): void {
    this.isDetecting = true;
    this.expenseService.runAnomalyDetection().subscribe({
      next: (result: any): void => {
        this.isDetecting = false;
        this.loadAnomalies();
      },
      error: (): void => {
        this.isDetecting = false;
      },
    });
  }

  filterBySeverity(event: Event): void {
    const severity = (event.target as HTMLSelectElement).value;
    this.expenseService.getAnomalies({
      severity: severity || undefined,
      limit: 50,
      offset: 0,
    }).subscribe();
  }

  filterByType(event: Event): void {
    const type = (event.target as HTMLSelectElement).value;
    this.expenseService.getAnomalies({
      type: type || undefined,
      limit: 50,
      offset: 0,
    }).subscribe();
  }

  markAsFalsePositive(anomaly: ExpenseAnomaly): void {
    this.expenseService
      .markAnomalyAsFalsePositive(anomaly.expenseId, anomaly.id, 'Marqué comme faux positif par utilisateur')
      .subscribe({
        next: () => {
          this.loadAnomalies();
        },
      });
  }
}
