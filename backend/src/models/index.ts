import { User } from './user.model';
import { Tenant } from './tenant.model';
import { Role } from './role.model';
import { UserTenant } from './user-tenant.model';
import { Invitation } from './invitation.model';
import { TenantJoinRequest } from './tenant-join-request.model';
import { TaxRate } from './tax-rate.model';
import { CustomRole } from './custom-role.model';
import { Client } from './client.model';
import { Invoice } from './invoice.model';
import { InvoiceItem } from './invoice-item.model';
import { ExpenseCategory } from './expense-category.model';
import { Expense } from './expense.model';
import { RiskAlert } from './risk-alert.model';

// Define associations
User.belongsToMany(Tenant, { through: UserTenant, foreignKey: 'userId', as: 'tenants' });
Tenant.belongsToMany(User, { through: UserTenant, foreignKey: 'tenantId', as: 'users' });

UserTenant.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserTenant.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
UserTenant.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Invitation.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Invitation.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
Invitation.belongsTo(User, { foreignKey: 'invitedBy', as: 'inviter' });

TenantJoinRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });
TenantJoinRequest.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
TenantJoinRequest.belongsTo(Role, { foreignKey: 'requestedRoleId', as: 'requestedRole' });
TenantJoinRequest.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

TaxRate.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(TaxRate, { foreignKey: 'tenantId', as: 'taxRates' });

CustomRole.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(CustomRole, { foreignKey: 'tenantId', as: 'customRoles' });

UserTenant.belongsTo(CustomRole, { foreignKey: 'customRoleId', as: 'customRole' });

// Client associations
Client.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(Client, { foreignKey: 'tenantId', as: 'clients' });

// Invoice associations
Invoice.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Invoice.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });
Invoice.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId', as: 'items' });
Tenant.hasMany(Invoice, { foreignKey: 'tenantId', as: 'invoices' });
Client.hasMany(Invoice, { foreignKey: 'clientId', as: 'invoices' });

// InvoiceItem associations
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

// ExpenseCategory associations
ExpenseCategory.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(ExpenseCategory, { foreignKey: 'tenantId', as: 'expenseCategories' });

// Expense associations
Expense.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Expense.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
Expense.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Tenant.hasMany(Expense, { foreignKey: 'tenantId', as: 'expenses' });

// RiskAlert associations
RiskAlert.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(RiskAlert, { foreignKey: 'tenantId', as: 'riskAlerts' });

export {
  User,
  Tenant,
  Role,
  UserTenant,
  Invitation,
  TenantJoinRequest,
  TaxRate,
  CustomRole,
  Client,
  Invoice,
  InvoiceItem,
  ExpenseCategory,
  Expense,
  RiskAlert,
};
