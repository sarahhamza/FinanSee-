import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Expense, ExpenseCategory, ExpenseStatus } from '../models/tenant.models';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private apiUrl = `${environment.apiUrl}/expenses`;

  constructor(private http: HttpClient) {}

  getAll(
    tenantId: string,
    filters?: { categoryId?: string; status?: ExpenseStatus; from?: string; to?: string; page?: number; limit?: number }
  ): Observable<{ expenses: Expense[]; total: number; page: number; limit: number }> {
    let params = new HttpParams().set('tenantId', tenantId);
    if (filters?.categoryId) params = params.set('categoryId', filters.categoryId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.from) params = params.set('from', filters.from);
    if (filters?.to) params = params.set('to', filters.to);
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    return this.http.get<any>(this.apiUrl, { params });
  }

  getById(id: string, tenantId: string): Observable<Expense> {
    return this.http.get<Expense>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  create(tenantId: string, data: any): Observable<Expense> {
    return this.http.post<Expense>(this.apiUrl, { ...data, tenantId });
  }

  update(id: string, tenantId: string, data: Partial<Expense>): Observable<Expense> {
    return this.http.put<Expense>(`${this.apiUrl}/${id}`, { ...data, tenantId });
  }

  updateStatus(id: string, tenantId: string, status: ExpenseStatus): Observable<Expense> {
    return this.http.patch<Expense>(`${this.apiUrl}/${id}/status`, { tenantId, status });
  }

  delete(id: string, tenantId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { params: { tenantId } });
  }

  getStats(tenantId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`, { params: { tenantId } });
  }

  getByCategory(tenantId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/by-category`, { params: { tenantId } });
  }

  getCategories(tenantId: string): Observable<ExpenseCategory[]> {
    return this.http.get<ExpenseCategory[]>(`${this.apiUrl}/categories`, { params: { tenantId } });
  }

  createCategory(tenantId: string, data: { name: string; color?: string; icon?: string }): Observable<ExpenseCategory> {
    return this.http.post<ExpenseCategory>(`${this.apiUrl}/categories`, { ...data, tenantId });
  }
}
