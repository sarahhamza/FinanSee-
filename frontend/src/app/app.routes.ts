import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/components/main-layout/main-layout.component';
import { ownerGuard, adminOrOwnerGuard } from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';
import { rolePermissionGuard } from './core/guards/role-permission.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent)
  },
  {
    path: 'access-denied',
    loadComponent: () => import('./core/components/access-denied/access-denied.component').then(m => m.AccessDeniedComponent)
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
        canActivate: [authGuard]
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canAccessDashboard'
        }
      },
      {
        path: 'dashboard/role-info',
        loadComponent: () => import('./features/dashboard/role-info/role-info.component').then(m => m.RoleInfoComponent),
        canActivate: [authGuard]
      },
      {
        path: 'tenant/create',
        loadComponent: () => import('./features/tenant/create-tenant/create-tenant.component').then(m => m.CreateTenantComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canCreateCompany'
        }
      },
      {
        path: 'tenant/join',
        loadComponent: () => import('./features/tenant/join-tenant/join-tenant.component').then(m => m.JoinTenantComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canJoinCompany'
        }
      },
      {
        path: 'tenant/my-requests',
        loadComponent: () => import('./features/tenant/my-requests/my-requests.component').then(m => m.MyRequestsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canViewMyRequests'
        }
      },
      {
        path: 'tenant/invitations',
        loadComponent: () => import('./features/tenant/invitations/invitations.component').then(m => m.InvitationsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canViewInvitations'
        }
      },
      {
        path: 'dashboard/pending-requests',
        loadComponent: () => import('./features/tenant/pending-requests/pending-requests.component').then(m => m.PendingRequestsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canViewReceivedRequests'
        }
      },
      {
        path: 'products',
        loadComponent: () => import('./features/products/products.component').then(m => m.ProductsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageProducts'
        }
      },
      {
        path: 'suppliers',
        loadComponent: () => import('./features/suppliers/suppliers.component').then(m => m.SuppliersComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageSuppliers'
        }
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/customers/customers.component').then(m => m.CustomersComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageCustomers'
        }
      },
      {
        path: 'bank-accounts',
        loadComponent: () => import('./features/bank-accounts/bank-accounts.component').then(m => m.BankAccountsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageBankAccounts'
        }
      },
      {
        path: 'quotes',
        loadComponent: () => import('./features/quotes/quotes.component').then(m => m.QuotesComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageQuotes'
        }
      },
      {
        path: 'invoices',
        loadComponent: () => import('./features/invoices/invoices.component').then(m => m.InvoicesComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageInvoices'
        }
      },
      {
        path: 'invoices/alerts/view',
        loadComponent: () => import('./features/invoices/invoice-alerts/invoice-alerts.component').then(m => m.InvoiceAlertsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageInvoices'
        }
      },
      {
        path: 'invoices/:invoiceId',
        loadComponent: () => import('./features/invoices/invoice-detail/invoice-detail.component').then(m => m.InvoiceDetailComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageInvoices'
        }
      },
      {
        path: 'expenses',
        loadChildren: () => import('./features/expenses/expenses.routes').then(m => m.EXPENSES_ROUTES),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageExpenses'
        }
      },
      {
        path: 'settings/users',
        loadComponent: () => import('./features/settings/user-management/user-management.component').then(m => m.UserManagementComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageUsers',
          action: 'Gestion des utilisateurs'
        }
      },
      {
        path: 'settings/roles',
        loadComponent: () => import('./features/settings/custom-roles/custom-roles.component').then(m => m.CustomRolesComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canManageRoles',
          action: 'Gestion des rôles'
        }
      },
      {
        path: 'settings/company',
        loadComponent: () => import('./features/settings/company-settings/company-settings.component').then(m => m.CompanySettingsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canConfigureCompany',
          action: 'Configuration de l\'entreprise'
        }
      },
      {
        path: 'settings/profile',
        loadComponent: () => import('./features/settings/edit-profile/edit-profile.component').then(m => m.EditProfileComponent),
        canActivate: [authGuard]
      },
      {
        path: 'settings/password',
        loadComponent: () => import('./features/settings/change-password/change-password.component').then(m => m.ChangePasswordComponent),
        canActivate: [authGuard]
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
