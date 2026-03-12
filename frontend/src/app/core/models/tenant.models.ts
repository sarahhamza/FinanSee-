export interface Tenant {
  id: string;
  name: string;
  slug: string;
  siret?: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  defaultVatRate: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Record<string, boolean>;
}

export interface UserTenant {
createdAt: string|number|Date;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  roleId: string;
  roleName: string;
  permissions: Record<string, boolean>;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  createdAt: Date;
}

export interface JoinRequest {
  id: string;
  userId: string;
  tenantId: string;
  requestedRoleId: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewedBy?: string;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  tenant?: Tenant;
  requestedRole?: Role;
  reviewer?: User;
}

export interface CreateJoinRequestDto {
  tenantId: string;
  requestedRoleId: string;
  message?: string;
}

export interface ReviewJoinRequestDto {
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

export interface SearchTenantResult {
  tenant: Tenant;
  owner: {
    firstName: string;
    lastName: string;
  } | null;
}

export interface Invitation {
  id: string;
  email: string;
  tenantId: string;
  roleId: string;
  token: string;
  invitedBy: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  tenant?: Tenant;
  role?: Role;
  inviter?: User;
}

export interface TaxRate {
  id: string;
  tenantId: string;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}
