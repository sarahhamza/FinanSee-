import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Invoice, InvoiceStatus } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private apiUrl = `${environment.apiUrl}/invoices`;

  constructor(private http: HttpClient) {}

  getAll(
    tenantId: string,
    filters?: { status?: InvoiceStatus; clientId?: string; from?: string; to?: string; page?: number; limit?: number }
  ): Observable<{ invoices: Invoice[]; total: number; page: number; limit: number }> {
    let params = new HttpParams().set('tenantId', tenantId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.clientId) params = params.set('clientId', filters.clientId);
    if (filters?.from) params = params.set('from', filters.from);
    if (filters?.to) params = params.set('to', filters.to);
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    return this.http.get<any>(this.apiUrl, { params });
  }

  getById(id: string, tenantId: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  create(tenantId: string, data: any): Observable<{ invoice: Invoice; anomalyAlert?: any }> {
    return this.http.post<{ invoice: Invoice; anomalyAlert?: any }>(this.apiUrl, { ...data, tenantId });
  }

  updateStatus(id: string, tenantId: string, status: InvoiceStatus, extra?: any): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.apiUrl}/${id}/status`, { tenantId, status, ...extra });
  }

  delete(id: string, tenantId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  getStats(tenantId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`, { params: { tenantId } });
  }

  downloadPdf(id: string, tenantId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/pdf`, {
      params: { tenantId },
      responseType: 'blob',
    });
  }

  sendEmail(id: string, tenantId: string, email?: string): Observable<{ message: string; recipientEmail: string }> {
    return this.http.post<{ message: string; recipientEmail: string }>(`${this.apiUrl}/${id}/send-email`, {
      tenantId,
      email,
    });
  }
}
