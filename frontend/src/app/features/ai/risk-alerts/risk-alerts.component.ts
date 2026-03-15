import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RiskService } from '../../../core/services/risk.service';
import { TenantService } from '../../../core/services/tenant.service';
import { FinancialKPIs, RiskAlert, RiskScore, UserTenant } from '../../../core/models/tenant.models';

@Component({
  selector: 'app-risk-alerts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './risk-alerts.component.html',
  styleUrls: ['./risk-alerts.component.scss']
})
export class RiskAlertsComponent implements OnInit {
  currentTenant: UserTenant | null = null;
  alerts: RiskAlert[] = [];
  riskScore: RiskScore | null = null;
  kpis: FinancialKPIs | null = null;
  trend: { revenue: any[]; expenses: any[] } | null = null;
  isLoading = false;
  isAnalyzing = false;
  error = '';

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

  loadDashboard(): void {
    if (!this.currentTenant) return;
    this.isLoading = true;
    this.error = '';

    forkJoin({
      score: this.riskService.getRiskScore(this.currentTenant.tenantId),
      alerts: this.riskService.getAlerts(this.currentTenant.tenantId),
      kpis: this.riskService.getKPIs(this.currentTenant.tenantId),
      trend: this.riskService.getMonthlyTrend(this.currentTenant.tenantId)
    }).subscribe({
      next: ({ score, alerts, kpis, trend }) => {
        this.riskScore = score;
        this.alerts = alerts;
        this.kpis = kpis;
        this.trend = trend;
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
    this.riskService.runAnalysis(this.currentTenant.tenantId).subscribe({
      next: () => {
        this.isAnalyzing = false;
        this.loadDashboard();
      },
      error: () => {
        this.error = 'Analyse impossible';
        this.isAnalyzing = false;
      }
    });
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

  formatCurrency(value: number | string | null | undefined): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }
}
