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
  createdAt: string | number | Date;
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
// ─── FinanSee AI domain models ─────────────────────────────────────────────────

export interface Client {
  id: string;
  tenantId: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  siret?: string;
  vatNumber?: string;
  currency: string;
  paymentTermsDays: number;
  notes?: string;
  isActive: boolean;
  totalInvoiced: number;
  totalPaid: number;
  creditLimit?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type InvoiceStatus = 'draft' | 'sent' | 'pending' | 'paid' | 'overdue' | 'cancelled' | 'partial';

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  vatAmount: number;
  subtotal: number;
  total: number;
  unit?: string;
  sortOrder: number;
}

export interface Invoice {
  id: string;
  tenantId: string;
  clientId: string;
  client?: Client;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  totalVat: number;
  total: number;
  discount: number;
  notes?: string;
  paymentMethod?: string;
  paidAmount: number;
  paidAt?: string;
  items?: InvoiceItem[];
  createdAt: Date;
  updatedAt: Date;
}

export type ExpenseStatus = 'pending' | 'validated' | 'rejected';

export interface ExpenseCategory {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  isSystem: boolean;
}

export interface Expense {
  id: string;
  tenantId: string;
  categoryId?: string;
  category?: ExpenseCategory;
  description: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
  date: string;
  paymentMethod?: string;
  vendor?: string;
  reference?: string;
  notes?: string;
  status: ExpenseStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical';
export type RiskAlertType = 'PAYMENT_DELAY' | 'CASH_FLOW' | 'EXPENSE_ANOMALY' | 'INVOICE_ANOMALY' | 'PROFITABILITY' | 'OVERDUE_INVOICE';

export interface RiskAlert {
  id: string;
  tenantId: string;
  type: RiskAlertType;
  severity: RiskSeverity;
  title: string;
  message: string;
  entityType?: 'invoice' | 'expense' | 'client' | 'general';
  entityId?: string;
  isRead: boolean;
  isDismissed: boolean;
  metadata?: Record<string, any>;
  detectedAt: string;
  expiresAt?: string;
}

export interface RiskScore {
  score: number;
  level: string;
  details: { total: number; critical: number; high: number; medium: number; low: number };
}

export interface FinancialKPIs {
  revenue_this_month: number;
  revenue_last_month: number;
  overdue_amount: number;
  upcoming_receivables: number;
  overdue_count: number;
  expenses_this_month: number;
  expenses_last_month: number;
}


