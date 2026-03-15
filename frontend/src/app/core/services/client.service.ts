import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Client } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private apiUrl = `${environment.apiUrl}/clients`;

  constructor(private http: HttpClient) {}

  getAll(tenantId: string, filters?: { search?: string; isActive?: boolean; page?: number; limit?: number }): Observable<{ clients: Client[]; total: number; page: number; limit: number }> {
    let params = new HttpParams().set('tenantId', tenantId);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.isActive !== undefined) params = params.set('isActive', String(filters.isActive));
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    return this.http.get<any>(this.apiUrl, { params });
  }

  getById(id: string, tenantId: string): Observable<Client> {
    return this.http.get<Client>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  create(tenantId: string, data: Partial<Client>): Observable<Client> {
    return this.http.post<Client>(this.apiUrl, { ...data, tenantId });
  }

  update(id: string, tenantId: string, data: Partial<Client>): Observable<Client> {
    return this.http.put<Client>(`${this.apiUrl}/${id}`, { ...data, tenantId });
  }

  delete(id: string, tenantId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  getStats(tenantId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`, { params: { tenantId } });
  }
}
