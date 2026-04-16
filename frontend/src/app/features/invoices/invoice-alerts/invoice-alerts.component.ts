import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InvoiceAlertService, InvoiceDuplicateAlert, AlertStatus, AlertLevel } from '../../../core/services/invoice-alert.service';

@Component({
  selector: 'app-invoice-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './invoice-alerts.component.html',
  styleUrls: ['./invoice-alerts.component.scss']
})
export class InvoiceAlertsComponent implements OnInit, OnDestroy {
  alerts: InvoiceDuplicateAlert[] = [];
  filteredAlerts: InvoiceDuplicateAlert[] = [];
  error: string | null = null;

  // Filters
  selectedStatus: AlertStatus | '' = 'pending'; // Load only PENDING by default
  selectedAlertLevel: AlertLevel | '' = '';
  sortBy = 'created_at';
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  // Review modal
  showReviewModal = false;
  selectedAlert: InvoiceDuplicateAlert | null = null;
  reviewAction: 'confirmed_duplicate' | 'false_positive' = 'confirmed_duplicate';
  reviewNote = '';
  reviewingAlertId: string | null = null;

  // Real-time notification
  showNotification = false;
  notificationAlert: InvoiceDuplicateAlert | null = null;
  notificationTimeout: any = null;

  // Action buttons state
  actioningAlertId: string | null = null;

  private destroy$ = new Subject<void>();

  statusOptions: { value: AlertStatus | ''; label: string }[] = [
    { value: '', label: 'Tous les statuts' },
    { value: 'pending', label: '⏳ En attente' },
    { value: 'reviewed', label: '✅ Examiné' },
    { value: 'false_positive', label: '❌ Faux positif' }
  ];

  alertLevelOptions: { value: AlertLevel | ''; label: string; color: string }[] = [
    { value: '', label: 'Tous les niveaux', color: '' },
    { value: 'critical', label: '🔴 Critique', color: 'critical' },
    { value: 'high', label: '🟠 Élevé', color: 'high' },
    { value: 'medium', label: '🟡 Moyen', color: 'medium' },
    { value: 'low', label: '🟢 Faible', color: 'low' }
  ];

  constructor(private alertService: InvoiceAlertService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadAlerts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAlerts(): void {
    this.error = null;
    console.log('[ALERTS] Loading with status:', this.selectedStatus || 'ALL', 'level:', this.selectedAlertLevel || 'ALL');

    this.alertService
      .getAlerts({
        status: (this.selectedStatus as AlertStatus) || undefined,
        alertLevel: this.selectedAlertLevel || undefined,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('[ALERTS] ✅ Received', data.length, 'alerts');
          
          // Show notification for first pending alert if this is the initial load
          if (this.alerts.length === 0 && data.length > 0 && data[0].status === 'pending') {
            const firstAlert = data[0];
            this.showAlertNotification(firstAlert);
          }

          this.alerts = data;
          this.filteredAlerts = data;
          console.log('[ALERTS] Alerts state updated:', this.alerts.length);
          // Force change detection
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('[ALERTS] ❌ Error loading alerts:', err);
          this.error = 'Impossible de charger les alertes de doublons.';
          this.cdr.detectChanges();
        }
      });
  }

  onStatusChange(): void {
    console.log('[ALERTS] Status changed to:', this.selectedStatus);
    this.loadAlerts();
  }

  onAlertLevelChange(): void {
    console.log('[ALERTS] Alert level changed to:', this.selectedAlertLevel);
    this.loadAlerts();
  }

  openReviewModal(alert: InvoiceDuplicateAlert): void {
    this.selectedAlert = alert;
    this.reviewAction = 'confirmed_duplicate';
    this.reviewNote = '';
    this.showReviewModal = true;
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.selectedAlert = null;
    this.reviewNote = '';
    this.reviewingAlertId = null;
  }

  submitReview(): void {
    if (!this.selectedAlert) return;

    this.reviewingAlertId = this.selectedAlert.id;
    this.cdr.detectChanges();

    this.alertService
      .reviewAlert(this.selectedAlert.id, this.reviewAction, this.reviewNote)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Update the alert in the list
          const index = this.alerts.findIndex((a) => a.id === this.selectedAlert!.id);
          if (index !== -1) {
            this.alerts[index].status = 'reviewed';
            this.alerts[index].reviewNote = this.reviewNote;
            this.alerts[index].reviewedAt = new Date();
          }
          window.alert('✅ Alerte examinée avec succès !');
          this.reviewingAlertId = null;
          this.cdr.detectChanges();
          this.closeReviewModal();
          this.loadAlerts(); // Reload to reflect changes
        },
        error: (err) => {
          console.error('Error reviewing alert:', err);
          window.alert('❌ Erreur lors de l\'examen de l\'alerte');
          this.error = 'Erreur lors de la mise à jour de l\'alerte.';
          this.reviewingAlertId = null;
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Quick action: Accept the invoice (keep it)
   */
  acceptInvoice(alert: InvoiceDuplicateAlert, event: Event): void {
    event.stopPropagation();
    this.actioningAlertId = alert.id;

    this.alertService
      .acceptDuplicate(alert.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('✅ Doublon accepté - Facture confirmée');
          const index = this.alerts.findIndex((a) => a.id === alert.id);
          if (index !== -1) {
            this.alerts[index].status = 'reviewed';
            this.alerts[index].reviewedAt = new Date();
          }
          window.alert('✅ Facture acceptée avec succès !');
          this.actioningAlertId = null;
          this.cdr.detectChanges();
          this.loadAlerts();
        },
        error: (err) => {
          console.error('Erreur lors de l\'acceptation:', err);
          window.alert('❌ Erreur lors de l\'acceptation');
          this.actioningAlertId = null;
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Quick action: Reject/Delete the duplicate invoice
   */
  deleteInvoice(alert: InvoiceDuplicateAlert, event: Event): void {
    event.stopPropagation();

    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette facture en doublon ?')) {
      return;
    }

    this.actioningAlertId = alert.id;
    this.cdr.detectChanges();

    this.alertService
      .refuseDuplicate(alert.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('🗑️ Réponse du serveur:', response);
          const index = this.alerts.findIndex((a) => a.id === alert.id);
          if (index !== -1) {
            this.alerts[index].status = 'false_positive';
            this.alerts[index].reviewedAt = new Date();
          }
          
          // Show appropriate message based on deletion result
          if (response.invoiceDeleted) {
            window.alert('✅ Facture en doublon supprimée avec succès !');
          } else {
            window.alert('⚠️ Alerte fermée. Facture non trouvée dans la base de données.');
          }
          
          this.actioningAlertId = null;
          this.cdr.detectChanges();
          this.loadAlerts();
        },
        error: (err) => {
          console.error('❌ Erreur lors de la suppression:', err);
          window.alert('❌ Erreur lors de la suppression de la facture');
          this.actioningAlertId = null;
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Show real-time notification for new alert (simple toast)
   */
  showAlertNotification(alert: InvoiceDuplicateAlert): void {
    this.notificationAlert = alert;
    this.showNotification = true;

    // Auto-dismiss notification after 5 seconds
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
    }
    this.notificationTimeout = setTimeout(() => {
      this.dismissNotification();
    }, 5000);

    // Force change detection
    this.cdr.detectChanges();
  }

  /**
   * Dismiss notification
   */
  dismissNotification(): void {
    this.showNotification = false;
    this.notificationAlert = null;
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }
  }

  getAlertLevelColor(level: AlertLevel): string {
    switch (level) {
      case 'critical':
        return '#dc2626';
      case 'high':
        return '#ff7f50';
      case 'medium':
        return '#fbbf24';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  }

  getAlertLevelIcon(level: AlertLevel): string {
    switch (level) {
      case 'critical':
        return '🔴';
      case 'high':
        return '🟠';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
      default:
        return '⚪';
    }
  }

  getSimilarityColor(score: number): string {
    if (score >= 90) return '#dc2626'; // critical red
    if (score >= 80) return '#ff7f50'; // high orange
    if (score >= 70) return '#fbbf24'; // medium yellow
    return '#10b981'; // low green
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'N/A';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatTime(date: Date | string | undefined): string {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  formatScore(score: number | string | undefined): string {
    if (score === undefined) return '0.0';
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    return isNaN(numScore) ? '0.0' : numScore.toFixed(1);
  }

  convertToNumber(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') return parseFloat(value) || 0;
    return 0;
  }
  expandedAlerts: Set<string> = new Set();

toggleDetails(alertId: string): void {
  if (this.expandedAlerts.has(alertId)) {
    this.expandedAlerts.delete(alertId);
  } else {
    this.expandedAlerts.add(alertId);
  }
}

isExpanded(alertId: string): boolean {
  return this.expandedAlerts.has(alertId);
}
}
