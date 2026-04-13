import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BankAccount {
  id: string;
  tenantId: string;
  bankName: string;
  bankIban: string;
  bankBic: string;
  accountHolder: string;
  accountNumber: string;
  routingNumber?: string;
  swiftCode?: string;
  logoUrl?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

@Injectable({
  providedIn: 'root',
})
export class BankAccountService {
  private apiUrl = `${environment.apiUrl}/bank-accounts`;

  constructor(private http: HttpClient) {}

  /**
   * Get all bank accounts with optional filters
   */
  getBankAccounts(filters?: {
    search?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }): Observable<BankAccount[]> {
    let params = new HttpParams();

    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    if (filters?.hasOwnProperty('isActive')) {
      params = params.set('isActive', filters.isActive ? 'true' : 'false');
    }

    if (filters?.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }

    if (filters?.sortOrder) {
      params = params.set('sortOrder', filters.sortOrder);
    }

    return this.http.get<BankAccount[]>(this.apiUrl, { params });
  }

  /**
   * Get a specific bank account by ID
   */
  getBankAccount(id: string): Observable<BankAccount> {
    return this.http.get<BankAccount>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get the default bank account
   */
  getDefaultBankAccount(): Observable<BankAccount> {
    return this.http.get<BankAccount>(`${this.apiUrl}/default/account`);
  }

  /**
   * Create a new bank account
   */
  createBankAccount(data: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>): Observable<BankAccount> {
    return this.http.post<BankAccount>(this.apiUrl, data);
  }

  /**
   * Update a bank account
   */
  updateBankAccount(id: string, data: Partial<Omit<BankAccount, 'id' | 'tenantId'>>): Observable<BankAccount> {
    return this.http.put<BankAccount>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete a bank account
   */
  deleteBankAccount(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
