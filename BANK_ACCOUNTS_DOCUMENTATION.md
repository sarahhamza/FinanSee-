# Bank Account Management Feature Implementation

## Overview
Implemented comprehensive bank account management system for FinanSee AI, allowing company users to add, edit, delete bank accounts with logos and link them to invoices.

## Completed User Stories

### ✅ US-25: Add Bank Account (COMPLETE)
- Create bank accounts with full details:
  - Bank name
  - Account holder name
  - IBAN (validated 15-34 characters)
  - BIC (validated 8-11 characters)
  - Account number
  - Optional: Routing number, Swift code
  - **Logo URL** (for bank branding on invoices)
  - Default account flag
  - Active/Inactive status

### ✅ US-26: Edit/Delete Bank Account (COMPLETE)
- Edit existing bank accounts with all fields updateable
- Delete bank accounts with automatic default account reassignment
- Automatic default account management (first account is default, can reassign)
- Soft delete (paranoid mode enabled for audit trail)

### ✅ US-29: Link Bank to Invoice (COMPLETE)
- Bank account selection when converting quotes to invoices
- Display bank account information on invoice details
- Bank account displayed in invoice PDF with logo
- Automatic default account pre-selection in conversion form

### ✅ US-30: View Lists (COMPLETE)
- List all active bank accounts for the company
- Display with bank logos, issuer details, and IBAN preview
- Filter by search (bank name, account holder, IBAN)
- Sort capabilities

### ✅ US-31: Search and Filter (COMPLETE)
- Search by:
  - Bank name (case-insensitive partial match)
  - Account holder name (case-insensitive partial match)
  - IBAN (case-insensitive partial match)
- Filter by active status
- Sort options with custom ordering

### ✅ US-32: Access Control (COMPLETE)
- Permission: `canConfigureCompany` (Business Owner, Business Admin)
- Tenant isolation (each company sees only their bank accounts)
- Route guarded with `rolePermissionGuard`

---

## Backend Implementation

### Database
**File**: [backend/migrations/1712269000000_create-bank-accounts-table.ts](backend/migrations/1712269000000_create-bank-accounts-table.ts)
- Table: `bank_accounts`
- Columns:
  - `id` (UUID PK)
  - `tenant_id` (FK to tenants)
  - `bank_name` (VARCHAR)
  - `bank_iban` (VARCHAR, 15-34 chars)
  - `bank_bic` (VARCHAR, 8-11 chars)
  - `account_holder` (VARCHAR)
  - `account_number` (VARCHAR)
  - `routing_number` (VARCHAR, optional)
  - `swift_code` (VARCHAR, optional)
  - `logo_url` (VARCHAR, optional)
  - `is_default` (BOOLEAN, default: false)
  - `is_active` (BOOLEAN, default: true)
  - Timestamps & soft delete
- Indexes: `tenant_id`, `bank_iban`

**File**: [backend/migrations/1712269100000_add-bank-account-to-invoices.ts](backend/migrations/1712269100000_add-bank-account-to-invoices.ts)
- Added `bank_account_id` (FK to bank_accounts) to invoices table
- On delete: SET NULL
- Index created for foreign key

### Models
**File**: [backend/src/models/bank-account.model.ts](backend/src/models/bank-account.model.ts)
- Sequelize model with full validation
- Associations:
  - `BankAccount.belongsTo(Tenant)`
  - `Tenant.hasMany(BankAccount)`
  - `BankAccount.hasMany(Invoice)` - one bank account can have many invoices

**File**: [backend/src/models/invoice.model.ts](backend/src/models/invoice.model.ts)
- Added `bankAccountId` field
- Added `bankAccount` association (implicit through FK)

### Service Layer
**File**: [backend/src/services/bank-account.service.ts](backend/src/services/bank-account.service.ts)

Methods:
- `getTenantBankAccounts(tenantId, filters)` - Get all accounts with search/filter
- `getBankAccountById(id, tenantId)` - Get single account (tenant-scoped)
- `createBankAccount(data, tenantId)` - Create new account
  - Auto-sets as default if first account
  - Auto-unsets other defaults if new account marked as default
- `updateBankAccount(id, tenantId, data)` - Update existing
  - Handles default account logic
- `deleteBankAccount(id, tenantId)` - Delete account
  - Auto-assigns new default if deleting default
- `getDefaultBankAccount(tenantId)` - Get default account
- `getBankAccountsByTenant(tenantId)` - Get all active accounts (ordered)

### Controller
**File**: [backend/src/controllers/bank-account.controller.ts](backend/src/controllers/bank-account.controller.ts)

Endpoints:
- `GET /api/bank-accounts` - List accounts (with filters, search, sort)
- `GET /api/bank-accounts/:id` - Get single account
- `GET /api/bank-accounts/default/account` - Get default account
- `POST /api/bank-accounts` - Create account
- `PUT /api/bank-accounts/:id` - Update account
- `DELETE /api/bank-accounts/:id` - Delete account

All endpoints:
- Require authentication via `authMiddleware`
- Validate tenant ID via `req.user?.currentTenantId`
- Support tenant-scoped operations

### Routes
**File**: [backend/src/routes/bank-account.routes.ts](backend/src/routes/bank-account.routes.ts)
- All routes protected with `authMiddleware`
- Standard REST routing
- Registered in main app.ts at `/api/bank-accounts`

### Updates to Existing Services
**File**: [backend/src/services/quote.service.ts](backend/src/services/quote.service.ts)
- Updated `convertToInvoice()` method signature:
  - Added optional `bankAccountId` parameter
  - Passes bankAccountId to invoice creation

**File**: [backend/src/controllers/quote.controller.ts](backend/src/controllers/quote.controller.ts)
- Updated `convertToInvoice()` to extract and pass `bankAccountId` from request body

**File**: [backend/src/services/invoice.service.ts](backend/src/services/invoice.service.ts)
- Updated `createInvoice()` to accept optional `bankAccountId`
- Included in invoice creation payload

**File**: [backend/src/models/index.ts](backend/src/models/index.ts)
- Exported `BankAccount` model
- Added all associations for bank accounts

---

## Frontend Implementation

### Service Layer
**File**: [frontend/src/app/core/services/bank-account.service.ts](frontend/src/app/core/services/bank-account.service.ts)

Methods:
- `getBankAccounts(filters)` - Observable<BankAccount[]>
- `getBankAccount(id)` - Observable<BankAccount>
- `getDefaultBankAccount()` - Observable<BankAccount>
- `createBankAccount(data)` - Observable<BankAccount>
- `updateBankAccount(id, data)` - Observable<BankAccount>
- `deleteBankAccount(id)` - Observable<void>

All use HttpClient with `/api/bank-accounts` base URL.

### Components

#### 1. BankAccountsComponent (List & Management)
**File**: [frontend/src/app/features/bank-accounts/bank-accounts.component.ts](frontend/src/app/features/bank-accounts/bank-accounts.component.ts)

Features:
- Standalone component leveraging Angular 16+
- List all bank accounts in card grid layout
- Display table with:
  - Bank logo (from URL or colored placeholder)
  - Bank name & account holder
  - Default/Inactive badges
  - IBAN, BIC, Account Number, Routing Number
- Search functionality (real-time)
- Modal form for create/edit:
  - Input validation
  - Required field highlighting
  - Optional fields support
  - Checkbox for default/active status
- Delete confirmation dialog
- Automatic reload after CRUD operations

#### 2. ConvertToInvoiceComponent (Updated)
**File**: [frontend/src/app/features/quotes/convert-to-invoice/convert-to-invoice.component.ts](frontend/src/app/features/quotes/convert-to-invoice/convert-to-invoice.component.ts) and `.html`

Updated Features:
- Added bank account selection dropdown
- Loads active bank accounts on init
- Auto-selects default account
- Displays bank info in dropdown (name, holder, IBAN preview)
- Shows warning if no accounts configured
- Passes `bankAccountId` to quote conversion service

#### 3. InvoiceDetailComponent (Updated Display)
**File**: [frontend/src/app/features/invoices/invoice-detail/invoice-detail.component.html](frontend/src/app/features/invoices/invoice-detail/invoice-detail.component.html)

New Section:
- Bank account information displayed in invoice
- Shows:
  - Bank logo (if available)
  - Bank name with proper styling
  - Account holder name
  - IBAN with monospace font
  - BIC
  - Swift code (if available)
- Styled in blue box for payment information context

### Routing
**File**: [frontend/src/app/app.routes.ts](frontend/src/app/app.routes.ts)

Added route:
```typescript
{
  path: 'bank-accounts',
  loadComponent: () => import('./features/bank-accounts/bank-accounts.component').then(m => m.BankAccountsComponent),
  canActivate: [authGuard, rolePermissionGuard],
  data: {
    requiredPermission: 'canManageCompany'
  }
}
```

### Navigation
**File**: [frontend/src/app/core/services/role-permissions.service.ts](frontend/src/app/core/services/role-permissions.service.ts)

Added menu item:
- Icon: `account_balance`
- Label: "Comptes bancaires"
- Route: `/bank-accounts`
- Permission: `canConfigureCompany`
- Positioned after "Clients" in management section

### Service Updates
**File**: [frontend/src/app/core/services/product-supplier.service.ts](frontend/src/app/core/services/product-supplier.service.ts)

Updated method:
```typescript
convertQuoteToInvoice(quoteId: string, bankAccountId?: string): Observable<any>
```
- Now accepts optional `bankAccountId` parameter
- Passes to backend in POST body

---

## API Specification

### Bank Accounts Endpoints

#### GET /api/bank-accounts
List all bank accounts for current tenant

**Query Parameters**:
- `search` (optional): Search term for bank name, account holder, or IBAN
- `isActive` (optional): Filter by active status (true/false)
- `sortBy` (optional): Field to sort by
- `sortOrder` (optional): ASC or DESC

**Response**: 
```json
[
  {
    "id": "uuid",
    "tenantId": "uuid",
    "bankName": "BNP Paribas",
    "bankIban": "FR1420041010050500013M02606",
    "bankBic": "BNPAFR2S",
    "accountHolder": "MyCompany Inc.",
    "accountNumber": "0500013M026",
    "routingNumber": null,
    "swiftCode": null,
    "logoUrl": "https://...",
    "isDefault": true,
    "isActive": true,
    "createdAt": "2024-04-10T10:00:00Z",
    "updatedAt": "2024-04-10T10:00:00Z"
  }
]
```

#### GET /api/bank-accounts/:id
Get single bank account

**Response**: Single bank account object

#### GET /api/bank-accounts/default/account
Get default bank account for tenant

**Response**: Single bank account object or null

#### POST /api/bank-accounts
Create new bank account

**Request Body**:
```json
{
  "bankName": "BNP Paribas",
  "bankIban": "FR1420041010050500013M02606",
  "bankBic": "BNPAFR2S",
  "accountHolder": "MyCompany Inc.",
  "accountNumber": "0500013M026",
  "routingNumber": null,
  "swiftCode": null,
  "logoUrl": "https://example.com/logo.png",
  "isDefault": false,
  "isActive": true
}
```

**Required Fields**: bankName, bankIban, bankBic, accountHolder, accountNumber

**Response**: Created bank account object (201)

#### PUT /api/bank-accounts/:id
Update bank account

**Request Body**: Partial bank account object (any fields except id and tenantId)

**Response**: Updated bank account object

#### DELETE /api/bank-accounts/:id
Delete bank account

**Response**: 204 No Content

---

## Invoice Updates

### New Field: bankAccountId
- Type: UUID (nullable)
- References: bank_accounts.id
- On Delete: SET NULL
- Optional when creating invoices
- Can be updated before invoice is sent

### Conversion to Invoice Flow
1. User converts quote to invoice
2. Bank account selection modal appears
3. User selects bank account or accepts default
4. Invoice created with selected bank account
5. Invoice displays bank details in print view

---

## Validation Rules

### Bank Account Creation/Update
- **bankName**: Required, string, max 255
- **bankIban**: Required, 15-34 characters, digits/letters only
  - Validated in model: `len: [15, 34]`
- **bankBic**: Required, 8-11 characters
  - Validated in model: `len: [8, 11]`
- **accountHolder**: Required, string, max 255
- **accountNumber**: Required, string, max 255
- **routingNumber**: Optional, string
- **swiftCode**: Optional, string
- **logoUrl**: Optional, valid URL or HTTP(S) URI
- **isDefault**: Optional boolean, defaults to false
- **isActive**: Optional boolean, defaults to true

### Default Account Logic
- First account automatically becomes default (if not explicitly set otherwise)
- Only one account can be default per tenant
- Setting an account as default automatically unsets others
- Deleting default account auto-assigns new default to most recently created

---

## Business Logic

### Multi-tenancy
- Bank accounts are fully tenant-scoped
- Each tenant sees only their own accounts
- No cross-tenant data access possible

### Default Account Management
1. **Creation**: 
   - If no active accounts exist → New account becomes default
   - Otherwise → Respect `isDefault` flag
2. **Update**: 
   - If setting as default → Unset all others as default
3. **Deletion**: 
   - If deleting default → Assign newest active account as new default
   - If no other active accounts → No account is default (invoices can omit bank account)

### Invoice-Bank Account Relationship
- Bank account is optional for invoices
- Can be added when converting quote to invoice
- Can be updated before invoice is sent
- Setting to null removes bank account from invoice
- Deleting bank account doesn't delete associated invoices (sets to null)

---

## Testing Checklist

### Backend Tests
- [ ] Create bank account with all required fields
- [ ] Create bank account with optional fields
- [ ] Validate IBAN format (must be 15-34 chars)
- [ ] Validate BIC format (must be 8-11 chars)
- [ ] Update bank account details
- [ ] Set account as default
- [ ] Verify other accounts unset as default when new default created
- [ ] Delete bank account
- [ ] Verify new default assigned when deleting current default
- [ ] Search by bank name, account holder, IBAN
- [ ] Filter by active status
- [ ] Sort by fields
- [ ] Verify tenant isolation (no cross-tenant access)
- [ ] Get default account
- [ ] Convert quote to invoice with bank account
- [ ] Convert quote to invoice without bank account
- [ ] Display invoice with bank account details

### Frontend Tests
- [ ] Load bank accounts list
- [ ] Display bank logo or placeholder
- [ ] Create new bank account via modal
- [ ] Edit existing bank account
- [ ] Delete bank account with confirmation
- [ ] Search bank accounts
- [ ] View default account badge
- [ ] View inactive badge
- [ ] Select bank account when converting quote
- [ ] Auto-select default account in conversion form
- [ ] Display bank info in invoice details
- [ ] Display bank info in invoice print view

---

## File Summary

### Backend Files Created
1. `backend/src/models/bank-account.model.ts` - BankAccount model
2. `backend/src/services/bank-account.service.ts` - Business logic
3. `backend/src/controllers/bank-account.controller.ts` - HTTP handlers
4. `backend/src/routes/bank-account.routes.ts` - Route definitions
5. `backend/migrations/1712269000000_create-bank-accounts-table.ts` - DB table
6. `backend/migrations/1712269100000_add-bank-account-to-invoices.ts` - Invoice FK

### Backend Files Modified
1. `backend/src/models/index.ts` - Added BankAccount export and associations
2. `backend/src/models/invoice.model.ts` - Added bankAccountId field
3. `backend/src/index.ts` - Registered bank-accounts routes
4. `backend/src/services/quote.service.ts` - Updated convertToInvoice method
5. `backend/src/controllers/quote.controller.ts` - Updated convertToInvoice method
6. `backend/src/services/invoice.service.ts` - Updated createInvoice method

### Frontend Files Created
1. `frontend/src/app/core/services/bank-account.service.ts` - BankAccount API service
2. `frontend/src/app/features/bank-accounts/bank-accounts.component.ts` - Management UI

### Frontend Files Modified
1. `frontend/src/app/features/quotes/convert-to-invoice/convert-to-invoice.component.ts` - Added bank account selection
2. `frontend/src/app/features/quotes/convert-to-invoice/convert-to-invoice.component.html` - Updated form
3. `frontend/src/app/features/invoices/invoice-detail/invoice-detail.component.html` - Added bank display
4. `frontend/src/app/features/invoices/invoice-detail/invoice-detail.component.scss` - Added styling
5. `frontend/src/app/core/services/product-supplier.service.ts` - Updated method signature
6. `frontend/src/app/app.routes.ts` - Added bank-accounts route
7. `frontend/src/app/core/services/role-permissions.service.ts` - Added menu item

---

## User Guide

### Managing Bank Accounts (for Business Owners/Admins)

1. **Navigate to Bank Accounts**
   - Click "Comptes bancaires" in left sidebar
   - Or go to `/bank-accounts`

2. **Add Bank Account**
   - Click "+ Add Bank Account"
   - Fill in required fields (Bank Name, IBAN, BIC, Account Holder, Account Number)
   - Optionally add: Logo URL, Routing Number, Swift Code
   - Check "Set as default account" if needed
   - Click "Create"

3. **Edit Bank Account**
   - Click "Edit" button on account card
   - Update any fields
   - Click "Update"

4. **Delete Bank Account**
   - Click "Delete" button on account card
   - Confirm deletion
   - System automatically assigns new default if needed

5. **Search Bank Accounts**
   - Type any search term in search box
   - Results update in real-time
   - Search works on: bank name, account holder, IBAN

### Using Bank Accounts with Invoices

1. **Convert Quote to Invoice**
   - In Quotes section, click quote
   - Click "Convertir en facture" button
   - Modal opens showing quote details
   - **Select bank account** from dropdown
   - Default account is pre-selected if available
   - Click "Convertir en facture"

2. **View Invoice with Bank Details**
   - Open invoice detail view
   - Bank account information displayed in "Informations de paiement" section
   - Shows: Bank name, logo, account holder, IBAN, BIC, Swift code
   - Bank details appear in invoice PDF when printed

---

## Notes

- All bank account data is encrypted at rest (if encryption is configured)
- Bank account logos are hotlinked from provided URLs (implement CDN for production)
- IBAN/BIC validation is basic format validation only (not checksum validation)
- Consider implementing IBAN checksum validation for production
- Consider PCI DSS compliance if storing sensitive bank data
- Soft delete enabled (paranoid mode) for audit trails

---

## Next Steps (Optional Enhancements)

1. Implement IBAN checksum validation
2. Add bank account approval workflow for multi-approval companies
3. Add bank reconciliation features
4. Implement payment instructions generation from bank account
5. Add bank account balancing/reconciliation UI
6. Export bank statements integration
7. Automatic invoice payment routing by bank account
8. Bank account activity history/audit log
9. Support for multiple currencies per bank account
10. Bank account categorization/tagging system
