import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, Supplier, CreateProductDto, UpdateProductDto, CreateSupplierDto, UpdateSupplierDto } from '../models/product-supplier.models';

@Injectable({
  providedIn: 'root'
})
export class ProductSupplierService {
  private productApiUrl = `${environment.apiUrl}/products`;
  private supplierApiUrl = `${environment.apiUrl}/suppliers`;

  constructor(private http: HttpClient) {}

  // ==================== PRODUCTS ====================

  /**
   * Get all products
   */
  getProducts(category?: string, isActive?: boolean): Observable<Product[]> {
    let url = this.productApiUrl;
    const params: any = {};
    
    if (category) params.category = category;
    if (isActive !== undefined) params.isActive = isActive;

    return this.http.get<Product[]>(url, { params });
  }

  /**
   * Get product by ID
   */
  getProduct(productId: string): Observable<Product> {
    return this.http.get<Product>(`${this.productApiUrl}/${productId}`);
  }

  /**
   * Create product
   */
  createProduct(data: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(this.productApiUrl, data);
  }

  /**
   * Update product
   */
  updateProduct(productId: string, data: UpdateProductDto): Observable<Product> {
    return this.http.patch<Product>(`${this.productApiUrl}/${productId}`, data);
  }

  /**
   * Deactivate product
   */
  deactivateProduct(productId: string): Observable<any> {
    return this.http.patch<any>(`${this.productApiUrl}/${productId}/deactivate`, {});
  }

  /**
   * Delete product
   */
  deleteProduct(productId: string): Observable<any> {
    return this.http.delete<any>(`${this.productApiUrl}/${productId}`);
  }

  /**
   * Get products by category
   */
  getProductsByCategory(category: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.productApiUrl}/category/${category}`);
  }

  /**
   * Import products from CSV/TSV file
   */
  importProducts(fileContent: string): Observable<any> {
    return this.http.post<any>(`${this.productApiUrl}/import`, { data: fileContent });
  }

  // ==================== SUPPLIERS ====================

  /**
   * Get all suppliers
   */
  getSuppliers(category?: string, isActive?: boolean): Observable<Supplier[]> {
    let url = this.supplierApiUrl;
    const params: any = {};
    
    if (category) params.category = category;
    if (isActive !== undefined) params.isActive = isActive;

    return this.http.get<Supplier[]>(url, { params });
  }

  /**
   * Get supplier by ID
   */
  getSupplier(supplierId: string): Observable<Supplier> {
    return this.http.get<Supplier>(`${this.supplierApiUrl}/${supplierId}`);
  }

  /**
   * Create supplier
   */
  createSupplier(data: CreateSupplierDto): Observable<Supplier> {
    return this.http.post<Supplier>(this.supplierApiUrl, data);
  }

  /**
   * Update supplier
   */
  updateSupplier(supplierId: string, data: UpdateSupplierDto): Observable<Supplier> {
    return this.http.patch<Supplier>(`${this.supplierApiUrl}/${supplierId}`, data);
  }

  /**
   * Deactivate supplier
   */
  deactivateSupplier(supplierId: string): Observable<any> {
    return this.http.patch<any>(`${this.supplierApiUrl}/${supplierId}/deactivate`, {});
  }

  /**
   * Update supplier evaluation score
   */
  updateEvaluationScore(supplierId: string, score: number): Observable<any> {
    return this.http.patch<any>(`${this.supplierApiUrl}/${supplierId}/evaluation`, { score });
  }

  /**
   * Delete supplier
   */
  deleteSupplier(supplierId: string): Observable<any> {
    return this.http.delete<any>(`${this.supplierApiUrl}/${supplierId}`);
  }

  /**
   * Get suppliers by category
   */
  getSuppliersByCategory(category: string): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(`${this.supplierApiUrl}/category/${category}`);
  }

  /**
   * Import suppliers from CSV/TSV file
   */
  importSuppliers(fileContent: string): Observable<any> {
    return this.http.post<any>(`${this.supplierApiUrl}/import`, { data: fileContent });
  }

  // ==================== CUSTOMERS ====================

  /**
   * Get all customers
   */
  getCustomers(sector?: string, companySize?: string): Observable<any[]> {
    let url = `${environment.apiUrl}/customers`;
    const params: any = {};
    
    if (sector) params.sector = sector;
    if (companySize) params.companySize = companySize;

    return this.http.get<any[]>(url, { params });
  }

  /**
   * Get customer by ID
   */
  getCustomer(customerId: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/customers/${customerId}`);
  }

  /**
   * Create customer
   */
  createCustomer(data: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/customers`, data);
  }

  /**
   * Update customer
   */
  updateCustomer(customerId: string, data: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/customers/${customerId}`, data);
  }

  /**
   * Delete customer
   */
  deleteCustomer(customerId: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}/customers/${customerId}`);
  }

  /**
   * Get customers by segment
   */
  getCustomersBySegment(sector?: string, companySize?: string): Observable<any[]> {
    const params: any = {};
    if (sector) params.sector = sector;
    if (companySize) params.companySize = companySize;
    
    return this.http.get<any[]>(`${environment.apiUrl}/customers/segment/filter`, { params });
  }

  /**
   * Import customers from CSV/TSV file
   */
  importCustomers(formData: FormData): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/customers/import`, formData);
  }

  // ==================== QUOTES ====================

  /**
   * Get all quotes
   */
  getQuotes(customerId?: string, status?: string): Observable<any[]> {
    let url = `${environment.apiUrl}/quotes`;
    const params: any = {};
    
    if (customerId) params.customerId = customerId;
    if (status) params.status = status;

    return this.http.get<any[]>(url, { params });
  }

  /**
   * Get quote by ID
   */
  getQuote(quoteId: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/quotes/${quoteId}`);
  }

  /**
   * Create quote
   */
  createQuote(data: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/quotes`, data);
  }

  /**
   * Update quote
   */
  updateQuote(quoteId: string, data: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}/quotes/${quoteId}`, data);
  }

  /**
   * Confirm quote
   */
  confirmQuote(quoteId: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/quotes/${quoteId}/confirm`, {});
  }

  /**
   * Send quote by email
   */
  sendQuoteEmail(quoteId: string, data: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/quotes/${quoteId}/send`, data);
  }

  /**
   * Convert quote to invoice
   */
  convertQuoteToInvoice(quoteId: string, bankAccountId?: string): Observable<any> {
    const body = bankAccountId ? { bankAccountId } : {};
    return this.http.post<any>(`${environment.apiUrl}/quotes/${quoteId}/convert-to-invoice`, body);
  }

  /**
   * Delete quote
   */
  deleteQuote(quoteId: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}/quotes/${quoteId}`);
  }

  /**
   * Archive quote (mark as archived/cancelled)
   */
  archiveQuote(quoteId: string): Observable<any> {
    return this.http.patch<any>(`${environment.apiUrl}/quotes/${quoteId}/archive`, {});
  }
}
