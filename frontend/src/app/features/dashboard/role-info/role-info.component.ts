import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantService } from '../../../core/services/tenant.service';
import { RolePermissionsService, MenuPermissions } from '../../../core/services/role-permissions.service';
import { UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-role-info',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="role-info-container">
      <div class="card">
        <h2>Informations de rôle</h2>
        
        <div class="info-section">
          <h3>Entreprise actuelle</h3>
          <p *ngIf="!currentTenant" class="no-tenant">Aucune entreprise sélectionnée</p>
          <div *ngIf="currentTenant">
            <p><strong>Nom:</strong> {{ currentTenant.tenantName }}</p>
            <p><strong>Rôle:</strong> <span class="role-badge">{{ currentTenant.roleName }}</span></p>
          </div>
        </div>

        <div class="info-section" *ngIf="permissions">
          <h3>Permissions actives</h3>
          <div class="permissions-grid">
            <div class="permission-item" *ngIf="permissions.canAccessDashboard">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Dashboard</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canManageInvoices">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Gérer factures</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canManageExpenses">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Gérer dépenses</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canManageUsers">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Gérer utilisateurs</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canViewReports">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Voir rapports</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canViewAIAlerts">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Alertes IA</span>
            </div>
            <div class="permission-item" *ngIf="permissions.canConfigureCompany">
              <span class="material-symbols-outlined">check_circle</span>
              <span>Configurer entreprise</span>
            </div>
            <div class="permission-item" *ngIf="permissions.isPlatformAdmin">
              <span class="material-symbols-outlined">admin_panel_settings</span>
              <span>Admin Platform</span>
            </div>
          </div>
        </div>

        <div class="info-section" *ngIf="userTenants.length > 0">
          <h3>Mes entreprises ({{ userTenants.length }})</h3>
          <div class="tenants-list">
            <div 
              *ngFor="let tenant of userTenants" 
              class="tenant-item"
              [class.active]="tenant.tenantId === currentTenant?.tenantId"
            >
              <div class="tenant-info">
                <strong>{{ tenant.tenantName }}</strong>
                <span class="role-badge-small">{{ tenant.roleName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .role-info-container {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    h2 {
      color: #333;
      margin: 0 0 1.5rem 0;
      font-size: 1.5rem;
    }

    h3 {
      color: #667eea;
      margin: 0 0 1rem 0;
      font-size: 1.1rem;
    }

    .info-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .info-section:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .no-tenant {
      color: #999;
      font-style: italic;
    }

    .role-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .role-badge-small {
      background: #e0e7ff;
      color: #667eea;
      padding: 0.2rem 0.5rem;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .permissions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }

    .permission-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      background: #f0fdf4;
      border-radius: 8px;
      color: #547d4a;
    }

    .permission-item .material-symbols-outlined {
      font-size: 20px;
    }

    .tenants-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .tenant-item {
      padding: 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .tenant-item.active {
      border-color: #667eea;
      background: #f0f4ff;
    }

    .tenant-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    p {
      margin: 0.5rem 0;
    }
  `]
})
export class RoleInfoComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  userTenants: UserTenant[] = [];
  permissions: MenuPermissions | null = null;

  constructor(
    private tenantService: TenantService,
    private rolePermissionsService: RolePermissionsService
  ) {}

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant: UserTenant | null) => {
      this.currentTenant = tenant;
      this.updatePermissions();
    });

    this.tenantService.userTenants$.subscribe((tenants: UserTenant[]) => {
      this.userTenants = tenants;
    });
  }

  updatePermissions(): void {
    const roleName = this.currentTenant?.roleName || null;
    const hasTenant = this.currentTenant !== null;
    this.permissions = this.rolePermissionsService.getPermissions(roleName, hasTenant);
  }
}


