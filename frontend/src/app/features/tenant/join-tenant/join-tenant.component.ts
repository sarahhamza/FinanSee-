import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TenantService } from '../../../core/services/tenant.service';
import { SearchTenantResult, Role } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-join-tenant',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './join-tenant.component.html',
  styleUrls: ['./join-tenant.component.scss']
})
export class JoinTenantComponent implements OnInit {
  step: 'search' | 'found' | 'request' | 'success' = 'search';
  siret: string = '';
  searching: boolean = false;
  submitting: boolean = false;
  errorMessage: string = '';
  errorTitle: string = '';
  tenantResult: SearchTenantResult | null = null;
  availableRoles: Role[] = [];
  selectedRoleId: string = '';
  message: string = '';

  constructor(
    private tenantService: TenantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load available roles from backend
    this.tenantService.getAvailableRoles().subscribe({
      next: (roles) => {
        // Filter out Business Owner role for join requests
        this.availableRoles = roles.filter(r => r.name !== 'Business Owner');
      },
      error: (error) => {
        console.error('Error loading roles:', error);
      }
    });
  }

  formatSiret(): void {
    let cleaned = this.siret.replace(/\D/g, '');
    if (cleaned.length > 14) {
      cleaned = cleaned.substring(0, 14);
    }
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 3 === 0) {
        formatted += ' ';
      }
      formatted += cleaned[i];
    }
    this.siret = formatted;
  }

  formatSiretDisplay(siret: string): string {
    const cleaned = siret.replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 3 === 0) {
        formatted += ' ';
      }
      formatted += cleaned[i];
    }
    return formatted;
  }

  searchTenant(): void {
    this.searching = true;
    this.errorMessage = '';
    this.errorTitle = '';

    const cleanedSiret = this.siret.replace(/\s/g, '');

    if (cleanedSiret.length !== 14) {
      this.errorTitle = 'SIRET invalide';
      this.errorMessage = 'Le SIRET doit contenir exactement 14 chiffres.';
      this.searching = false;
      return;
    }

    this.tenantService.searchTenantBySiret(cleanedSiret).subscribe({
      next: (result) => {
        this.tenantResult = result;
        this.step = 'found';
        this.searching = false;
      },
      error: (error) => {
        this.errorTitle = 'AUCUNE ENTREPRISE TROUVÉE';
        this.errorMessage = 'Aucune entreprise n\'est enregistrée avec ce matricule.';
        this.searching = false;
      }
    });
  }

  resetSearch(): void {
    this.step = 'search';
    this.siret = '';
    this.errorMessage = '';
    this.errorTitle = '';
    this.tenantResult = null;
  }

  getSelectedRolePermissions(): string[] {
    const role = this.availableRoles.find(r => r.id === this.selectedRoleId);
    if (!role) return [];
    
    if (role.name === 'Accountant') {
      return [
        'Gérer les clients',
        'Créer et modifier des factures',
        'Gérer les dépenses',
        'Accéder au reporting',
        'Voir les alertes IA'
      ];
    } else if (role.name === 'Team Member') {
      return [
        'Saisir des dépenses',
        'Consulter les documents',
        'Voir son tableau de bord'
      ];
    }
    return [];
  }

  submitJoinRequest(): void {
    if (!this.selectedRoleId || !this.tenantResult) {
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    this.tenantService.createJoinRequest({
      tenantId: this.tenantResult.tenant.id,
      requestedRoleId: this.selectedRoleId,
      message: this.message
    }).subscribe({
      next: () => {
        this.step = 'success';
        this.submitting = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.error || 'Une erreur est survenue. Veuillez réessayer.';
        this.submitting = false;
      }
    });
  }

  navigateToMyRequests(): void {
    this.router.navigate(['/tenant/my-requests']);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
