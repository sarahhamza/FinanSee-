import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <nav class="bg-white shadow-md">
        <div class="max-w-7xl mx-auto px-6 py-4 flex gap-8">
          <a routerLink="/expenses" routerLinkActive="border-b-2 border-blue-600" class="text-gray-700 hover:text-blue-600 font-medium pb-1">
            📋 Dépenses
          </a>
          <a routerLink="/expenses/anomalies" routerLinkActive="border-b-2 border-blue-600" class="text-gray-700 hover:text-blue-600 font-medium pb-1">
            🚨 Anomalies
          </a>
          <a routerLink="/expenses/reporting" routerLinkActive="border-b-2 border-blue-600" class="text-gray-700 hover:text-blue-600 font-medium pb-1">
            📊 Reporting
          </a>
          <a routerLink="/expenses/categories" routerLinkActive="border-b-2 border-blue-600" class="text-gray-700 hover:text-blue-600 font-medium pb-1">
            🏷️ Catégories
          </a>
        </div>
      </nav>

      <main class="max-w-7xl mx-auto">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
})
export class ExpensesComponent {}
