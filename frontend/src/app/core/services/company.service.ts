import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TenantProfile {
  name: string;
  siret?: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  defaultVatRate?: number;
  currency?: string;
  invoicePrefix?: string;
  invoiceNextNumber?: number;
  invoiceFooter?: string;
  paymentTermsDays?: number;
  bankName?: string;
  bankIban?: string;
  bankBic?: string;
}

export interface TaxRate {
  id?: string;
  tenantId: string;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CustomRole {
  id?: string;
  tenantId: string;
  name: string;
  description?: string;
  permissions: Record<string, boolean>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TenantUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  roleName: string;
  joinedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Record<string, boolean>;
}

export interface TenantInvitation {
  id: string;
  email: string;
  tenantId: string;
  roleId?: string;
  roleName?: string;
  inviterName?: string;
  status: string;
  createdAt: Date | string;
  expiresAt?: Date | string;
}

export interface CreateInvitationResponse {
  userId?: string;
  invitationId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tenantName: string;
  roleName: string;
  expiresAt: Date;
  emailSent: boolean;
  warning?: string;
  invitationUrl?: string;
  accountCreated?: boolean;
  loginUrl?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // US-14, US-15: Update tenant profile and settings
  updateTenantProfile(tenantId: string, data: Partial<TenantProfile>): Observable<any> {
    return this.http.put(`${this.apiUrl}/tenants/${tenantId}`, data);
  }

  // Get tenant full details
  getTenantDetails(tenantId: string): Observable<TenantProfile> {
    return this.http.get<TenantProfile>(`${this.apiUrl}/tenants/${tenantId}`);
  }

  // US-16: Tax Rates Management
  createTaxRate(data: TaxRate): Observable<TaxRate> {
    return this.http.post<TaxRate>(`${this.apiUrl}/tax-rates`, data);
  }

  getTaxRates(tenantId: string): Observable<TaxRate[]> {
    return this.http.get<TaxRate[]>(`${this.apiUrl}/tax-rates`, {
      params: { tenantId }
    });
  }

  updateTaxRate(taxRateId: string, tenantId: string, data: Partial<TaxRate>): Observable<TaxRate> {
    return this.http.put<TaxRate>(`${this.apiUrl}/tax-rates/${taxRateId}`, {
      ...data,
      tenantId
    });
  }

  deleteTaxRate(taxRateId: string, tenantId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tax-rates/${taxRateId}`, {
      params: { tenantId }
    });
  }

  // US-22: Custom Roles Management
  createCustomRole(data: CustomRole): Observable<CustomRole> {
    return this.http.post<CustomRole>(`${this.apiUrl}/custom-roles`, data);
  }

  getCustomRoles(tenantId: string): Observable<CustomRole[]> {
    return this.http.get<CustomRole[]>(`${this.apiUrl}/custom-roles`, {
      params: { tenantId }
    });
  }

  updateCustomRole(customRoleId: string, tenantId: string, data: Partial<CustomRole>): Observable<CustomRole> {
    return this.http.put<CustomRole>(`${this.apiUrl}/custom-roles/${customRoleId}`, {
      ...data,
      tenantId
    });
  }

  deleteCustomRole(customRoleId: string, tenantId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/custom-roles/${customRoleId}`, {
      params: { tenantId }
    });
  }

  // US-19: Get all users in tenant
  getTenantUsers(tenantId: string): Observable<TenantUser[]> {
    return this.http.get<TenantUser[]>(`${this.apiUrl}/users`, {
      params: { tenantId }
    });
  }

  // Get available roles
  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.apiUrl}/users/roles`);
  }

  // US-20: Change user role
  updateUserRole(userId: string, tenantId: string, roleId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${userId}/role`, {
      tenantId,
      roleId
    });
  }

  // US-21: Remove user from tenant
  removeUserFromTenant(userId: string, tenantId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${userId}`, {
      body: { tenantId }
    });
  }

  // US-006: Create invitation
  createInvitation(email: string, firstName: string, lastName: string, tenantId: string, roleId: string): Observable<CreateInvitationResponse> {
    return this.http.post<CreateInvitationResponse>(`${this.apiUrl}/invitations/invite-member`, {
      email,
      firstName,
      lastName,
      tenantId,
      roleId
    });
  }

  getTenantInvitations(tenantId: string): Observable<TenantInvitation[]> {
    return this.http.get<TenantInvitation[]>(`${this.apiUrl}/invitations/tenant/${tenantId}`);
  }

  cancelInvitation(invitationId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/invitations/${invitationId}`);
  }
}
