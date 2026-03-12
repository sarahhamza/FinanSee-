import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Invitation } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-invitations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './invitations.component.html',
  styleUrls: ['./invitations.component.scss']
})
export class InvitationsComponent implements OnInit {
  invitations: Invitation[] = [];
  loading = true;
  processingIds = new Set<string>();

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInvitations();
  }

  loadInvitations(): void {
    this.loading = true;
    this.cdr.detectChanges();
    
    // Pour le moment, on simule car l'API backend n'a peut-être pas cette route
    // TODO: Créer une route backend GET /api/invitations/for-email/:email
    this.http.get<Invitation[]>(`${environment.apiUrl}/invitations/my-invitations`).subscribe({
      next: (invitations) => {
        this.invitations = invitations;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading invitations:', error);
        this.loading = false;
        // Pour le moment on affiche un tableau vide
        this.invitations = [];
        this.cdr.detectChanges();
      }
    });
  }

  acceptInvitation(invitation: Invitation): void {
    if (this.processingIds.has(invitation.id)) return;
    this.processingIds.add(invitation.id);

    this.http.post(`${environment.apiUrl}/invitations/accept/${invitation.token}`, {}).subscribe({
      next: () => {
        alert('Invitation acceptée avec succès !');
        this.loadInvitations();
        // Recharger les tenants de l'utilisateur
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        alert('Erreur lors de l\'acceptation de l\'invitation');
        console.error(error);
        this.processingIds.delete(invitation.id);
      }
    });
  }

  rejectInvitation(invitation: Invitation): void {
    if (this.processingIds.has(invitation.id)) return;
    if (!confirm('Êtes-vous sûr de vouloir refuser cette invitation ?')) return;
    
    this.processingIds.add(invitation.id);

    this.http.post(`${environment.apiUrl}/invitations/reject/${invitation.token}`, {}).subscribe({
      next: () => {
        alert('Invitation refusée');
        this.loadInvitations();
      },
      error: (error) => {
        alert('Erreur lors du refus de l\'invitation');
        console.error(error);
        this.processingIds.delete(invitation.id);
      }
    });
  }

  isProcessing(invitationId: string): boolean {
    return this.processingIds.has(invitationId);
  }

  isExpired(invitation: Invitation): boolean {
    return new Date(invitation.expiresAt) < new Date();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'badge-warning';
      case 'accepted':
        return 'badge-success';
      case 'rejected':
        return 'badge-danger';
      case 'cancelled':
        return 'badge-secondary';
      default:
        return 'badge-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'accepted':
        return 'Acceptée';
      case 'rejected':
        return 'Refusée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  }
}
