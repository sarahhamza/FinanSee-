import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Tenant,
  UserTenant,
  SearchTenantResult,
  CreateJoinRequestDto,
  JoinRequest,
  ReviewJoinRequestDto,
  Role
} from '../models/tenant.models';

@Injectable({
  providedIn: 'root'
})
export class TenantService {
  private apiUrl = `${environment.apiUrl}/tenants`;
  private joinRequestApiUrl = `${environment.apiUrl}/join-requests`;
  
  private userTenantsSubject = new BehaviorSubject<UserTenant[]>([]);
  public userTenants$ = this.userTenantsSubject.asObservable();
  
  private currentTenantSubject = new BehaviorSubject<UserTenant | null>(null);
  public currentTenant$ = this.currentTenantSubject.asObservable();

  constructor(private http: HttpClient) {
    // Ne pas charger les tenants automatiquement
    // Ils seront chargés après le login
  }

  /**
   * Clear all tenant data (useful on logout)
   */
  clearTenantData(): void {
    this.userTenantsSubject.next([]);
    this.currentTenantSubject.next(null);
    localStorage.removeItem('currentTenantId');
  }

  /**
   * Load user's tenants
   */
  loadUserTenants(): Observable<UserTenant[]> {
    console.log('[TenantService] Loading user tenants...');
    return this.http.get<UserTenant[]>(`${this.apiUrl}`).pipe(
      tap(tenants => {
        console.log('[TenantService] Loaded tenants for current user:', tenants);
        this.userTenantsSubject.next(tenants);
        
        // Set current tenant if none is set
        if (!this.currentTenantSubject.value && tenants.length > 0) {
          const savedTenantId = localStorage.getItem('currentTenantId');
          const tenant = savedTenantId 
            ? tenants.find(t => t.tenantId === savedTenantId) || tenants[0]
            : tenants[0];
          console.log('[TenantService] Setting current tenant:', tenant);
          this.setCurrentTenant(tenant);
        } else if (tenants.length === 0) {
          console.warn('[TenantService] No tenants found for this user');
        } else {
          console.log('[TenantService] Current tenant already set:', this.currentTenantSubject.value);
        }
      })
    );
  }

  /**
   * Set current tenant
   */
  setCurrentTenant(tenant: UserTenant): void {
    console.log('[TenantService] Setting current tenant to:', tenant);
    this.currentTenantSubject.next(tenant);
    localStorage.setItem('currentTenantId', tenant.tenantId);
  }

  /**
   * Get current tenant
   */
  getCurrentTenant(): UserTenant | null {
    return this.currentTenantSubject.value;
  }

  /**
   * Get user's tenants
   */
  getUserTenants(): UserTenant[] {
    return this.userTenantsSubject.value;
  }

  /**
   * Get tenant by ID
   */
  getTenant(tenantId: string): Observable<Tenant> {
    return this.http.get<Tenant>(`${this.apiUrl}/${tenantId}`);
  }

  /**
   * Create a new tenant
   */
  createTenant(data: FormData | Partial<Tenant>): Observable<Tenant> {
    return this.http.post<Tenant>(this.apiUrl, data).pipe(
      tap((newTenant) => {
        this.loadUserTenants().subscribe();
      })
    );
  }

  /**
   * Update tenant
   */
  updateTenant(tenantId: string, data: Partial<Tenant>): Observable<Tenant> {
    return this.http.patch<Tenant>(`${this.apiUrl}/${tenantId}`, data);
  }

  // ==================== JOIN REQUESTS ====================

  /**
   * Search for a tenant by SIRET
   */
  searchTenantBySiret(siret: string): Observable<SearchTenantResult> {
    return this.http.post<SearchTenantResult>(`${this.joinRequestApiUrl}/search-tenant`, { siret });
  }

  /**
   * Create a join request
   */
  createJoinRequest(data: CreateJoinRequestDto): Observable<{ message: string; joinRequest: JoinRequest }> {
    return this.http.post<{ message: string; joinRequest: JoinRequest }>(this.joinRequestApiUrl, data);
  }

  /**
   * Get user's join requests
   */
  getMyJoinRequests(): Observable<JoinRequest[]> {
    return this.http.get<JoinRequest[]>(`${this.joinRequestApiUrl}/my-requests`);
  }

  /**
   * Get join requests for a tenant (Business Owner/Admin)
   */
  getTenantJoinRequests(tenantId: string, status?: string): Observable<JoinRequest[]> {
    const params: any = status ? { status } : undefined;
    return this.http.get<JoinRequest[]>(`${this.joinRequestApiUrl}/tenant/${tenantId}`, params ? { params } : {});
  }

  /**
   * Review a join request
   */
  reviewJoinRequest(requestId: string, data: ReviewJoinRequestDto): Observable<{ message: string; joinRequest: JoinRequest }> {
    return this.http.patch<{ message: string; joinRequest: JoinRequest }>(
      `${this.joinRequestApiUrl}/${requestId}/review`,
      data
    ).pipe(
      tap(() => {
        // Reload user tenants if approved (user might have been added)
        if (data.status === 'approved') {
          this.loadUserTenants().subscribe();
        }
      })
    );
  }

  /**
   * Cancel a join request
   */
  cancelJoinRequest(requestId: string): Observable<{ message: string; joinRequest: JoinRequest }> {
    return this.http.delete<{ message: string; joinRequest: JoinRequest }>(
      `${this.joinRequestApiUrl}/${requestId}`
    );
  }

  /**
   * Get available roles
   */
  getAvailableRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${environment.apiUrl}/users/roles`);
  }
}
