import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DuplicateAlertExplanation {
  summary: string;
  risk_level: string;
  risk_reason: string;
  similarities: string[];
  differences: string[];
  recommendation: string;
  scores: {
    global: string;
    textuel: string;
    numerique: string;
  };
}

export interface InvoiceDuplicateAlert {
  id: string;
  tenantId: string;
  originalInvoiceId: string;
  duplicateInvoiceId: string;
  similarityScore: number;
  timeDifferenceMinutes: number;
  matchedFields: string[];
  alertLevel: 'critical' | 'high' | 'medium' | 'low';
  aiAnalysis: string;
  aiExplanation?: DuplicateAlertExplanation;
  status: 'pending' | 'reviewed' | 'false_positive';
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewNote?: string;
  createdAt: Date;
  updatedAt: Date;
  originalInvoice?: any;
  duplicateInvoice?: any;
  explanation?: DuplicateAlertExplanation;
}

export type AlertStatus = 'pending' | 'reviewed' | 'false_positive';
export type AlertLevel = 'critical' | 'high' | 'medium' | 'low';

@Injectable({
  providedIn: 'root'
})
export class InvoiceAlertService {
  private apiUrl = `${environment.apiUrl}/invoices`;

  constructor(private http: HttpClient) {}

  /**
   * Get all duplicate alerts with optional filters
   */
  getAlerts(filters?: {
    status?: AlertStatus;
    alertLevel?: AlertLevel;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }): Observable<InvoiceDuplicateAlert[]> {
    let url = `${this.apiUrl}/alerts`;
    const params = new URLSearchParams();

    if (filters) {
      if (filters.status) params.append('status', filters.status);
      if (filters.alertLevel) params.append('alertLevel', filters.alertLevel);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    }

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    return this.http.get<InvoiceDuplicateAlert[]>(url);
  }

  /**
   * Review a duplicate alert (confirm or reject)
   */
  reviewAlert(alertId: string, action: 'confirmed_duplicate' | 'false_positive', reviewNote?: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/alerts/${alertId}`, {
      action,
      reviewNote: reviewNote || null
    });
  }

  /**
   * Accept duplicate invoice - invoice already exists, just mark alert as reviewed
   */
  acceptDuplicate(alertId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/alerts/${alertId}/accept`, {});
  }

  /**
   * Refuse duplicate invoice - mark as false positive
   */
  refuseDuplicate(alertId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/alerts/${alertId}/refuse`, {});
  }

  /**
   * Get pending alerts count
   */
  getPendingAlertsCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.apiUrl}/alerts?status=pending`);
  }
  
}
