import { User } from './user.model';
import { Tenant } from './tenant.model';
import { Role } from './role.model';
import { UserTenant } from './user-tenant.model';
import { Invitation } from './invitation.model';
import { TenantJoinRequest } from './tenant-join-request.model';
import { TaxRate } from './tax-rate.model';
import { CustomRole } from './custom-role.model';
import { Product } from './product.model';
import { Supplier } from './supplier.model';
import { Customer } from './customer.model';
import { BankAccount } from './bank-account.model';
import { Quote } from './quote.model';
import { QuoteItem } from './quote-item.model';
import { Invoice } from './invoice.model';
import { InvoiceItem } from './invoice-item.model';
import { InvoiceDuplicateAlert } from './invoice-duplicate-alert.model';
import { ExpenseCategory } from './expense-category.model';
import { Expense } from './expense.model';
import { ExpenseAttachment } from './expense-attachment.model';
import { ExpenseAnomaly } from './expense-anomaly.model';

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

// Product associations
Product.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(Product, { foreignKey: 'tenantId', as: 'products' });

// Supplier associations
Supplier.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(Supplier, { foreignKey: 'tenantId', as: 'suppliers' });

// Customer associations
Customer.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(Customer, { foreignKey: 'tenantId', as: 'customers' });

// BankAccount associations
BankAccount.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(BankAccount, { foreignKey: 'tenantId', as: 'bankAccounts' });

// Quote associations
Quote.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Quote.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Quote.belongsTo(User, { foreignKey: 'createdBy', as: 'createdByUser' });
Quote.belongsTo(User, { foreignKey: 'updatedBy', as: 'updatedByUser' });
Quote.belongsTo(User, { foreignKey: 'sentBy', as: 'sentByUser' });
Quote.hasMany(QuoteItem, { foreignKey: 'quoteId', as: 'quoteItems', onDelete: 'CASCADE' });

Tenant.hasMany(Quote, { foreignKey: 'tenantId', as: 'quotes' });
Customer.hasMany(Quote, { foreignKey: 'customerId', as: 'quotes' });

// QuoteItem associations
QuoteItem.belongsTo(Quote, { foreignKey: 'quoteId', as: 'quote' });
QuoteItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// Invoice associations
Invoice.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Invoice.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Invoice.belongsTo(User, { foreignKey: 'createdBy', as: 'createdByUser' });
Invoice.belongsTo(User, { foreignKey: 'updatedBy', as: 'updatedByUser' });
Invoice.belongsTo(User, { foreignKey: 'sentBy', as: 'sentByUser' });
Invoice.belongsTo(Quote, { foreignKey: 'quoteId', as: 'quote' });
Invoice.belongsTo(BankAccount, { foreignKey: 'bankAccountId', as: 'bankAccount' });
Invoice.hasMany(InvoiceItem, { foreignKey: 'invoiceId', as: 'invoiceItems', onDelete: 'CASCADE' });

Tenant.hasMany(Invoice, { foreignKey: 'tenantId', as: 'invoices' });
Customer.hasMany(Invoice, { foreignKey: 'customerId', as: 'invoices' });
BankAccount.hasMany(Invoice, { foreignKey: 'bankAccountId', as: 'invoices' });
Quote.hasOne(Invoice, { foreignKey: 'quoteId', as: 'invoice' });

// InvoiceItem associations
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });
InvoiceItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
InvoiceItem.belongsTo(QuoteItem, { foreignKey: 'quoteItemId', as: 'quoteItem' });

// InvoiceDuplicateAlert associations
InvoiceDuplicateAlert.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
InvoiceDuplicateAlert.belongsTo(Invoice, { foreignKey: 'originalInvoiceId', as: 'originalInvoice' });
InvoiceDuplicateAlert.belongsTo(Invoice, { foreignKey: 'duplicateInvoiceId', as: 'duplicateInvoice' });
InvoiceDuplicateAlert.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

Tenant.hasMany(InvoiceDuplicateAlert, { foreignKey: 'tenantId', as: 'duplicateAlerts' });
Invoice.hasMany(InvoiceDuplicateAlert, { foreignKey: 'originalInvoiceId', as: 'duplicateAlertsAsOriginal' });
Invoice.hasMany(InvoiceDuplicateAlert, { foreignKey: 'duplicateInvoiceId', as: 'duplicateAlertsAsDuplicate' });

// Expense Category associations
ExpenseCategory.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
ExpenseCategory.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
ExpenseCategory.hasMany(Expense, { foreignKey: 'categoryId', as: 'expenses' });
Tenant.hasMany(ExpenseCategory, { foreignKey: 'tenantId', as: 'expenseCategories' });

// Expense associations
Expense.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Expense.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
Expense.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
Expense.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Expense.belongsTo(User, { foreignKey: 'validatedBy', as: 'validator' });
Expense.hasMany(ExpenseAttachment, { foreignKey: 'expenseId', as: 'attachments' });
Expense.hasMany(ExpenseAnomaly, { foreignKey: 'expenseId', as: 'anomalies' });
Tenant.hasMany(Expense, { foreignKey: 'tenantId', as: 'expenses' });
Supplier.hasMany(Expense, { foreignKey: 'supplierId', as: 'expenses' });

// ExpenseAttachment associations
ExpenseAttachment.belongsTo(Expense, { foreignKey: 'expenseId', as: 'expense' });
ExpenseAttachment.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
ExpenseAttachment.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });

// ExpenseAnomaly associations
ExpenseAnomaly.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
ExpenseAnomaly.belongsTo(Expense, { foreignKey: 'expenseId', as: 'expense' });
ExpenseAnomaly.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
ExpenseAnomaly.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
ExpenseAnomaly.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });
Tenant.hasMany(ExpenseAnomaly, { foreignKey: 'tenantId', as: 'expenseAnomalies' });

export {
  User,
  Tenant,
  Role,
  UserTenant,
  Invitation,
  TenantJoinRequest,
  TaxRate,
  CustomRole,
  Product,
  Supplier,
  Customer,
  BankAccount,
  Quote,
  QuoteItem,
  Invoice,
  InvoiceItem,
  InvoiceDuplicateAlert,
  ExpenseCategory,
  Expense,
  ExpenseAttachment,
  ExpenseAnomaly,
};
