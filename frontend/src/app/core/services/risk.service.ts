import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RiskAlert, RiskScore, FinancialKPIs } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class RiskService {
  private apiUrl = `${environment.apiUrl}/risk`;

  constructor(private http: HttpClient) {}

  runAnalysis(tenantId: string): Observable<{ analyzed: boolean; newAlerts: number; alerts: RiskAlert[] }> {
    return this.http.post<any>(`${this.apiUrl}/analyze`, { tenantId });
  }

  getRiskScore(tenantId: string): Observable<RiskScore> {
    return this.http.get<RiskScore>(`${this.apiUrl}/score`, { params: { tenantId } });
  }

  getAlerts(tenantId: string): Observable<RiskAlert[]> {
    return this.http.get<RiskAlert[]>(`${this.apiUrl}/alerts`, { params: { tenantId } });
  }

  markRead(id: string, tenantId: string): Observable<RiskAlert> {
    return this.http.patch<RiskAlert>(`${this.apiUrl}/alerts/${id}/read`, { tenantId });
  }

  dismissAlert(id: string, tenantId: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/alerts/${id}/dismiss`, { tenantId });
  }

  getKPIs(tenantId: string): Observable<FinancialKPIs> {
    return this.http.get<FinancialKPIs>(`${this.apiUrl}/kpis`, { params: { tenantId } });
  }

  getMonthlyTrend(tenantId: string): Observable<{ revenue: any[]; expenses: any[] }> {
    return this.http.get<any>(`${this.apiUrl}/trend`, { params: { tenantId } });
  }
}
