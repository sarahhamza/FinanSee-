import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TaxRate } from '../models/tenant.models';

@Injectable({
  providedIn: 'root'
})
export class TaxRateService {
  private apiUrl = `${environment.apiUrl}/tax-rates`;

  constructor(private http: HttpClient) {}

  getTaxRates(tenantId: string): Observable<TaxRate[]> {
    return this.http.get<TaxRate[]>(`${this.apiUrl}?tenantId=${tenantId}`);
  }

  createTaxRate(taxRate: { tenantId: string; name: string; rate: number; isDefault?: boolean }): Observable<TaxRate> {
    return this.http.post<TaxRate>(this.apiUrl, taxRate);
  }

  updateTaxRate(taxRateId: string, tenantId: string, updates: { name?: string; rate?: number; isDefault?: boolean }): Observable<TaxRate> {
    return this.http.put<TaxRate>(`${this.apiUrl}/${taxRateId}`, { tenantId, ...updates });
  }

  deleteTaxRate(taxRateId: string, tenantId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${taxRateId}?tenantId=${tenantId}`);
  }
}
