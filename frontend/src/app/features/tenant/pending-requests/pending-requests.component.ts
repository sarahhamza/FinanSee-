import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TenantService } from '../../../core/services/tenant.service';
import { JoinRequest, UserTenant, Role } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-pending-requests',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './pending-requests.component.html',
  styleUrls: ['./pending-requests.component.scss']
})
export class PendingRequestsComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  requests: JoinRequest[] = [];
  loading = true;
  pendingCount = 0;
  selectedRequest: JoinRequest | null = null;
  selectedRole: string = '';
  processing = false;
  errorMessage = '';
  availableRoles: Role[] = [];

  constructor(
    private tenantService: TenantService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Load available roles
    this.tenantService.getAvailableRoles().subscribe({
      next: (roles) => {
        this.availableRoles = roles;
      },
      error: (error) => {
        console.error('Error loading roles:', error);
      }
    });

    // Load current tenant and requests
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadRequests();
      }
    });
  }

  loadRequests(): void {
    if (!this.currentTenant) return;
    
    this.loading = true;
    this.cdr.detectChanges();
    
    this.tenantService.getTenantJoinRequests(this.currentTenant.tenantId, 'pending').subscribe({
      next: (requests) => {
        this.requests = requests;
        this.pendingCount = requests.length;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading requests:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectRequest(request: JoinRequest): void {
    this.selectedRequest = request;
    this.selectedRole = request.requestedRoleId || '';
    this.errorMessage = '';
  }

  closeDetail(): void {
    this.selectedRequest = null;
    this.selectedRole = '';
    this.errorMessage = '';
  }

  getRoleName(roleId: string): string {
    return this.availableRoles.find(r => r.id === roleId)?.name || 'Unknown';
  }

  getRolePermissions(roleId: string): string[] {
    const role = this.availableRoles.find(r => r.id === roleId);
    if (!role || !role.permissions) return [];

    const permissions: string[] = [];
    if (role.permissions['manageUsers']) permissions.push('Gérer les utilisateurs');
    if (role.permissions['manageClients']) permissions.push('Gérer les clients');
    if (role.permissions['manageInvoices']) permissions.push('Créer et modifier des factures');
    if (role.permissions['manageExpenses']) permissions.push('Gérer les dépenses');
    if (role.permissions['viewReporting']) permissions.push('Accéder au reporting');
    if (role.permissions['viewAIAlerts']) permissions.push('Voir les alertes IA');
    if (role.permissions['deleteCompany']) permissions.push('Supprimer l\'entreprise');

    return permissions;
  }

  getTimeSince(date: Date): string {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    
    if (seconds < 60) return 'Il y a quelques secondes';
    if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)} minute${Math.floor(seconds / 60) > 1 ? 's' : ''}`;
    if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)} heure${Math.floor(seconds / 3600) > 1 ? 's' : ''}`;
    return `Il y a ${Math.floor(seconds / 86400)} jour${Math.floor(seconds / 86400) > 1 ? 's' : ''}`;
  }

  isNewUser(createdAt: Date): boolean {
    const hoursSince = (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
    return hoursSince < 24;
  }

  acceptRequest(): void {
    if (!this.selectedRequest || !this.selectedRole) {
      this.errorMessage = 'Veuillez sélectionner un rôle';
      return;
    }

    this.processing = true;
    this.errorMessage = '';

    this.tenantService.reviewJoinRequest(this.selectedRequest.id, {
      status: 'approved'
    }).subscribe({
      next: () => {
        this.requests = this.requests.filter(r => r.id !== this.selectedRequest?.id);
        this.pendingCount = this.requests.length;
        this.processing = false;
        this.selectedRequest = null;
        alert('✅ Demande acceptée avec succès!');
      },
      error: (error) => {
        console.error('Error accepting request:', error);
        this.errorMessage = 'Erreur lors de l\'acceptation de la demande';
        this.processing = false;
      }
    });
  }

  rejectRequest(): void {
    if (!this.selectedRequest) return;

    const reason = prompt('Raison du refus (optionnel):');
    if (reason === null) return; // User cancelled

    this.processing = true;
    this.errorMessage = '';

    this.tenantService.reviewJoinRequest(this.selectedRequest.id, {
      status: 'rejected',
      rejectionReason: reason || undefined
    }).subscribe({
      next: () => {
        this.requests = this.requests.filter(r => r.id !== this.selectedRequest?.id);
        this.pendingCount = this.requests.length;
        this.processing = false;
        this.selectedRequest = null;
        alert('❌ Demande refusée');
      },
      error: (error) => {
        console.error('Error rejecting request:', error);
        this.errorMessage = 'Erreur lors du refus de la demande';
        this.processing = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
