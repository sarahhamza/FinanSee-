import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TenantService } from '../../../core/services/tenant.service';
import { JoinRequest } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-requests.component.html',
  styleUrls: ['./my-requests.component.scss']
})
export class MyRequestsComponent implements OnInit {
  requests: JoinRequest[] = [];
  loading = true;

  constructor(
    private tenantService: TenantService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.loading = true;
    this.cdr.detectChanges();
    
    this.tenantService.getMyJoinRequests().subscribe({
      next: (requests) => {
        this.requests = requests;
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

  formatSiret(siret: string): string {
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

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'approved': 'Acceptée',
      'rejected': 'Refusée',
      'cancelled': 'Annulée'
    };
    return labels[status] || status;
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'pending': 'schedule',
      'approved': 'check_circle',
      'rejected': 'cancel',
      'cancelled': 'block'
    };
    return icons[status] || 'help';
  }

  cancelRequest(request: JoinRequest): void {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette demande ?')) {
      return;
    }

    this.tenantService.cancelJoinRequest(request.id).subscribe({
      next: () => {
        this.requests = this.requests.filter(r => r.id !== request.id);
        alert('Demande annulée avec succès');
      },
      error: (error) => {
        console.error('Error cancelling request:', error);
        alert('Erreur lors de l\'annulation de la demande');
      }
    });
  }

  accessTenant(request: JoinRequest): void {
    if (request.status !== 'approved') return;
    // Navigate to the tenant's dashboard
    // Vérifier si l'utilisateur a déjà un tenant
    const currentTenant = this.tenantService.getCurrentTenant();
    if (currentTenant) {
      alert('Vous faites déjà partie d\'une entreprise. Pour rejoindre une autre entreprise, veuillez d\'abord quitter votre entreprise actuelle.');
      return;
    }
    this.router.navigate(['/dashboard']);
  }

  navigateToJoin(): void {
    this.router.navigate(['/tenant/join']);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
