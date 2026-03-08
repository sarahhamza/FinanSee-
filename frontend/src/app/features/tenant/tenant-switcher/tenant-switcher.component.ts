import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TenantService } from '../../../core/services/tenant.service';
import { UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-tenant-switcher',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="relative inline-block text-left">
      <button
        (click)="toggleDropdown()"
        class="inline-flex items-center justify-between w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <div class="flex items-center space-x-2">
          <span class="text-xl">🏢</span>
          <span class="max-w-xs truncate">
            {{ currentTenant?.tenantName || 'Sélectionner une entreprise' }}
          </span>
        </div>
        <svg class="w-5 h-5 ml-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
        </svg>
      </button>

      <!-- Dropdown Menu -->
      <div *ngIf="isOpen"
           class="absolute right-0 z-50 mt-2 w-80 origin-top-right bg-white border border-gray-200 rounded-lg shadow-lg"
           (clickOutside)="closeDropdown()">
        
        <!-- Header -->
        <div class="px-4 py-3 border-b border-gray-200">
          <h3 class="text-sm font-semibold text-gray-900">Mes entreprises</h3>
        </div>

        <!-- Tenants List -->
        <div class="py-2 max-h-96 overflow-y-auto">
          <div *ngFor="let tenant of userTenants"
               (click)="selectTenant(tenant)"
               class="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
               [ngClass]="{ 'bg-indigo-50': isCurrentTenant(tenant) }">
            <div class="flex items-start space-x-3">
              <div class="text-2xl">🏢</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <div class="font-medium text-gray-900 truncate">
                    {{ tenant.tenantName }}
                  </div>
                  <div *ngIf="isCurrentTenant(tenant)" class="ml-2 text-indigo-600">
                    ✓
                  </div>
                </div>
                <div class="text-sm text-gray-600">
                  Rôle: {{ tenant.roleName }}
                </div>
              </div>
            </div>
          </div>

          <!-- No Tenants -->
          <div *ngIf="userTenants.length === 0" class="px-4 py-6 text-center text-gray-500">
            Aucune entreprise
          </div>
        </div>

        <!-- Actions -->
        <div class="border-t border-gray-200 py-2">
          <button
            (click)="navigateToCreateTenant()"
            class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center space-x-2"
          >
            <span class="text-lg">➕</span>
            <span>Créer une entreprise</span>
          </button>
          <button
            (click)="navigateToJoinTenant()"
            class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center space-x-2"
          >
            <span class="text-lg">🔍</span>
            <span>Rejoindre avec code</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Click Outside Overlay -->
    <div *ngIf="isOpen"
         class="fixed inset-0 z-40"
         (click)="closeDropdown()">
    </div>
  `,
  styles: []
})
export class TenantSwitcherComponent implements OnInit {
  isOpen: boolean = false;
  userTenants: UserTenant[] = [];
  currentTenant: UserTenant | null = null;

  constructor(
    private tenantService: TenantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to user tenants
    this.tenantService.userTenants$.subscribe(tenants => {
      this.userTenants = tenants;
    });

    // Subscribe to current tenant
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
    });

    // Load tenants if not already loaded
    if (this.userTenants.length === 0) {
      this.tenantService.loadUserTenants().subscribe();
    }
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  closeDropdown(): void {
    this.isOpen = false;
  }

  isCurrentTenant(tenant: UserTenant): boolean {
    return this.currentTenant?.tenantId === tenant.tenantId;
  }

  selectTenant(tenant: UserTenant): void {
    this.tenantService.setCurrentTenant(tenant);
    this.closeDropdown();
    
    // Reload current page or navigate to dashboard
    if (this.router.url.includes('/dashboard')) {
      window.location.reload();
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  navigateToCreateTenant(): void {
    this.closeDropdown();
    this.router.navigate(['/tenant/create']);
  }

  navigateToJoinTenant(): void {
    this.closeDropdown();
    this.router.navigate(['/tenant/join']);
  }
}
