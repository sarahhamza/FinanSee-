import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { TenantService } from '../../services/tenant.service';
import { UserTenant } from '../../models/tenant.models';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.scss']
})
export class AccessDeniedComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  requiredRole: string = '';
  currentRole: string = '';
  attemptedAction: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    // Get current tenant
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
      this.currentRole = tenant?.roleName || '';
    });

    // Get query parameters (role guards) or fallback to permission guard context
    this.route.queryParams.subscribe(params => {
      const requiredPermission = localStorage.getItem('requiredPermission');
      const attemptedAction = localStorage.getItem('attemptedAction');

      this.requiredRole = params['requiredRole']
        || this.mapPermissionToReadableRole(requiredPermission)
        || 'Permission insuffisante';

      this.attemptedAction = params['action'] || attemptedAction || 'cette fonctionnalité';
    });
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  goToHome(): void {
    this.router.navigate(['/home']);
  }

  contactOwner(): void {
    // Open email client or show contact info
    alert('Fonctionnalité à venir : Contacter le Business Owner');
  }

  private mapPermissionToReadableRole(permission: string | null): string {
    if (!permission) return '';

    const mapping: Record<string, string> = {
      canConfigureCompany: 'Business Owner / Business Admin',
      canManageUsers: 'Business Owner / Business Admin',
      canManageInvoices: 'Business Owner / Business Admin / Accountant',
      canManageQuotes: 'Business Owner / Business Admin / Accountant',
      canManageClients: 'Business Owner / Business Admin / Accountant',
      canViewReceivedRequests: 'Business Owner / Business Admin',
      canCreateCompany: 'Utilisateur sans entreprise',
      canJoinCompany: 'Utilisateur sans entreprise',
      canViewAIAlerts: 'Business Owner / Business Admin / Accountant',
      canUseAIFeatures: 'Business Owner / Business Admin / Accountant',
    };

    return mapping[permission] || `Permission requise: ${permission}`;
  }
}
