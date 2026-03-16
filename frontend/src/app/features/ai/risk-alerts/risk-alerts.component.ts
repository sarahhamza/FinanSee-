import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RiskService } from '../../../core/services/risk.service';
import { TenantService } from '../../../core/services/tenant.service';
import { FinancialKPIs, RiskAlert, RiskScore, UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-risk-alerts',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe],
  templateUrl: './risk-alerts.component.html',
  styleUrls: ['./risk-alerts.component.scss']
})
export class RiskAlertsComponent implements OnInit, OnDestroy {
  currentTenant: UserTenant | null = null;
  alerts: RiskAlert[] = [];
  riskScore: RiskScore | null = null;
  kpis: FinancialKPIs | null = null;
  trend: { revenue: any[]; expenses: any[] } | null = null;
  isLoading = false;
  isAnalyzing = false;
  error = '';
  analysisResult: { newAlerts: number } | null = null;
  lastAnalysisTime: string | null = null;
  private dismissTimer: any;

  constructor(
    private riskService: RiskService,
    private tenantService: TenantService
  ) {}

  ngOnInit(): void {
    this.tenantService.currentTenant$.subscribe((tenant) => {
      this.currentTenant = tenant;
      if (tenant) {
        this.loadDashboard();
      }
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.dismissTimer);
  }

  loadDashboard(): void {
    if (!this.currentTenant) return;
    this.isLoading = true;
    this.error = '';

    forkJoin({
      score: this.riskService.getRiskScore(this.currentTenant.tenantId).pipe(catchError(() => of(null))),
      alerts: this.riskService.getAlerts(this.currentTenant.tenantId).pipe(catchError(() => of([]))),
      kpis: this.riskService.getKPIs(this.currentTenant.tenantId).pipe(catchError(() => of(null))),
      trend: this.riskService.getMonthlyTrend(this.currentTenant.tenantId).pipe(catchError(() => of({ revenue: [], expenses: [] })))
    }).subscribe({
      next: ({ score, alerts, kpis, trend }) => {
        this.riskScore = score;
        this.alerts = alerts;
        this.kpis = kpis;
        this.trend = trend;
        if (!score || !kpis) {
          this.error = 'Certaines donnees IA n ont pas pu etre chargees, mais l analyse reste disponible.';
        }
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Impossible de charger le cockpit de risques';
        this.isLoading = false;
      }
    });
  }

  runAnalysis(): void {
    if (!this.currentTenant) return;
    this.isAnalyzing = true;
    this.analysisResult = null;
    this.riskService.runAnalysis(this.currentTenant.tenantId).subscribe({
      next: (result) => {
        this.isAnalyzing = false;
        this.lastAnalysisTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        this.loadDashboard();
        setTimeout(() => {
          this.analysisResult = { newAlerts: result.newAlerts ?? 0 };
          clearTimeout(this.dismissTimer);
          this.dismissTimer = setTimeout(() => { this.analysisResult = null; }, 6000);
        }, 600);
      },
      error: () => {
        this.error = 'Analyse impossible. Vérifiez votre connexion et réessayez.';
        this.isAnalyzing = false;
      }
    });
  }

  dismissAnalysisResult(): void {
    this.analysisResult = null;
    clearTimeout(this.dismissTimer);
  }

  markRead(alert: RiskAlert): void {
    if (!this.currentTenant) return;
    this.riskService.markRead(alert.id, this.currentTenant.tenantId).subscribe({
      next: () => this.loadDashboard()
    });
  }

  dismiss(alert: RiskAlert): void {
    if (!this.currentTenant) return;
    this.riskService.dismissAlert(alert.id, this.currentTenant.tenantId).subscribe({
      next: () => this.loadDashboard()
    });
  }

  severityLabel(severity: string): string {
    switch (severity) {
      case 'critical': return 'Critique';
      case 'high': return 'Élevé';
      case 'medium': return 'Modéré';
      default: return 'Faible';
    }
  }

  alertTypeIcon(type: string): string {
    switch (type) {
      case 'OVERDUE_INVOICE': return '📄';
      case 'PAYMENT_DELAY':   return '⏰';
      case 'CASH_FLOW':       return '💸';
      case 'EXPENSE_ANOMALY': return '📊';
      case 'INVOICE_ANOMALY': return '🔍';
      case 'PROFITABILITY':   return '📉';
      default: return '⚠️';
    }
  }

  alertTypeLabel(type: string): string {
    switch (type) {
      case 'OVERDUE_INVOICE': return 'Facture en retard';
      case 'PAYMENT_DELAY':   return 'Retard de paiement';
      case 'CASH_FLOW':       return 'Trésorerie';
      case 'EXPENSE_ANOMALY': return 'Anomalie dépense';
      case 'INVOICE_ANOMALY': return 'Anomalie facture';
      case 'PROFITABILITY':   return 'Rentabilité';
      default: return type;
    }
  }

  scoreLevelClass(score: number): string {
    if (score >= 75) return 'level-critical';
    if (score >= 50) return 'level-high';
    if (score >= 25) return 'level-medium';
    return 'level-safe';
  }

  kpiDeltaPercent(current: number | null | undefined, previous: number | null | undefined): number | null {
    const c = Number(current ?? 0);
    const p = Number(previous ?? 0);
    if (!p) return null;
    return Math.round(((c - p) / Math.abs(p)) * 100);
  }

  get unreadCount(): number {
    return this.alerts.filter(a => !a.isRead).length;
  }

  formatCurrency(value: number | string | null | undefined): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }
}
