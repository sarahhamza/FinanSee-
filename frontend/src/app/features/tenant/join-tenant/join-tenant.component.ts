import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { TenantService } from '../../../core/services/tenant.service';
import { SearchTenantResult, Role } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-join-tenant',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './join-tenant.component.html',
  styleUrls: ['./join-tenant.component.scss']
})
export class JoinTenantComponent implements OnInit, OnDestroy {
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

  private destroy$ = new Subject<void>();

  constructor(
    private tenantService: TenantService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Load available roles from backend
    this.tenantService.getAvailableRoles().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (roles) => {
        // Filter out Business Owner role for join requests
        this.availableRoles = roles.filter(r => r.name !== 'Business Owner');
      },
      error: (error) => {
        console.error('Error loading roles:', error);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
    this.tenantResult = null;
    this.cdr.detectChanges();

    const cleanedSiret = this.siret.replace(/\s/g, '');

    if (cleanedSiret.length !== 14) {
      this.errorTitle = 'SIRET invalide';
      this.errorMessage = 'Le SIRET doit contenir exactement 14 chiffres.';
      this.searching = false;
      this.cdr.detectChanges();
      return;
    }

    console.log('Starting search for SIRET:', cleanedSiret);

    this.tenantService.searchTenantBySiret(cleanedSiret).pipe(
      timeout(10000), // 10 second timeout
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result) => {
        console.log('✓ Tenant search result:', result);
        this.tenantResult = result;
        this.step = 'found';
        this.searching = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('✗ Tenant search error:', error);
        this.searching = false;
        
        if (error.name === 'TimeoutError') {
          this.errorTitle = 'DÉLAI D\'ATTENTE DÉPASSÉ';
          this.errorMessage = 'La recherche a pris trop longtemps. Veuillez vérifier votre connexion.';
        } else {
          this.errorTitle = 'AUCUNE ENTREPRISE TROUVÉE';
          this.errorMessage = error?.error?.error || error?.message || 'Aucune entreprise n\'est enregistrée avec ce matricule.';
        }
        
        this.cdr.detectChanges();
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
    if (!role) {
      return [];
    }
    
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
    this.cdr.detectChanges();

    this.tenantService.createJoinRequest({
      tenantId: this.tenantResult.tenant.id,
      requestedRoleId: this.selectedRoleId,
      message: this.message
    }).pipe(
      timeout(10000),
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        console.log('✓ Join request submitted successfully');
        this.step = 'success';
        this.submitting = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('✗ Join request error:', error);
        this.submitting = false;
        this.errorMessage = error?.error?.error || error?.message || 'Une erreur est survenue. Veuillez réessayer.';
        this.cdr.detectChanges();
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

