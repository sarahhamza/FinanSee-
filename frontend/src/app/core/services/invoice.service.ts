import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BankAccount } from './bank-account.service';

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  quoteItemId?: string;
  productId?: string;
  description: string;
  quantity: number;
  unit: string;
  priceHT: number;
  vatRate: number;
  totalHT: number;
}

export interface Invoice {
  id: string;
  tenantId: string;
  customerId: string;
  invoiceNumber: string;
  status: 'draft' | 'confirmed' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';
  issueDate: Date;
  dueDate: Date;
  paymentDeadlineDate?: Date;
  currency: string;
  totalHT: number;
  totalTTC: number;
  amountPaid: number;
  notes?: string;
  internalNotes?: string;
  quoteId?: string;
  bankAccountId?: string;
  sentAt?: Date;
  sentBy?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
  customer?: any;
  bankAccount?: BankAccount;
  invoiceItems?: InvoiceItem[];
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = `${environment.apiUrl}/invoices`;

  constructor(private http: HttpClient) {}

  /**
   * Get all invoices with optional filters
   */
  getInvoices(filters?: any): Observable<Invoice[]> {
    let url = this.apiUrl;
    const params = new URLSearchParams();

    if (filters) {
      if (filters.customerId) params.append('customerId', filters.customerId);
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
    }

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    return this.http.get<Invoice[]>(url);
  }

  /**
   * Get single invoice by ID
   */
  getInvoice(invoiceId: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.apiUrl}/${invoiceId}`);
  }

  /**
   * Confirm invoice
   */
  confirmInvoice(invoiceId: string): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.apiUrl}/${invoiceId}/confirm`, {});
  }

  /**
   * Send invoice by email
   */
  sendInvoiceEmail(invoiceId: string, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${invoiceId}/send`, data);
  }

  /**
   * Update payment status
   */
  updatePaymentStatus(invoiceId: string, amountPaid: number): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.apiUrl}/${invoiceId}/payment`, { amountPaid });
  }

  /**
   * Delete invoice
   */
  deleteInvoice(invoiceId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${invoiceId}`);
  }
}
