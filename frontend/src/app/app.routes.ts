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
    path: 'info/:topic',
    loadComponent: () => import('./features/info/info-page.component').then(m => m.InfoPageComponent)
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
        path: 'clients',
        loadComponent: () => import('./features/clients/clients-list/clients-list.component').then(m => m.ClientsListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'clients/view',
        loadComponent: () => import('./features/clients/clients-list/clients-list.component').then(m => m.ClientsListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'invoices',
        loadComponent: () => import('./features/invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'quotes',
        loadComponent: () => import('./features/invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'expenses',
        loadComponent: () => import('./features/expenses/expense-list/expense-list.component').then(m => m.ExpenseListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'my-expenses',
        loadComponent: () => import('./features/expenses/expense-list/expense-list.component').then(m => m.ExpenseListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/ai/risk-alerts/risk-alerts.component').then(m => m.RiskAlertsComponent),
        canActivate: [authGuard]
      },
      {
        path: 'tasks',
        redirectTo: '/info/tasks',
        pathMatch: 'full'
      },
      {
        path: 'ai/alerts',
        loadComponent: () => import('./features/ai/risk-alerts/risk-alerts.component').then(m => m.RiskAlertsComponent),
        canActivate: [authGuard]
      },
      {
        path: 'ai/assistant',
        redirectTo: '/info/assistant-ia',
        pathMatch: 'full'
      },
      {
        path: 'team',
        loadComponent: () => import('./features/settings/user-management/user-management.component').then(m => m.UserManagementComponent),
        canActivate: [authGuard]
      },
      {
        path: 'team/invite',
        loadComponent: () => import('./features/settings/user-management/user-management.component').then(m => m.UserManagementComponent),
        canActivate: [authGuard]
      },
      {
        path: 'roles',
        loadComponent: () => import('./features/dashboard/role-info/role-info.component').then(m => m.RoleInfoComponent),
        canActivate: [authGuard]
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
        path: 'dashboard/pending-requests',
        loadComponent: () => import('./features/tenant/pending-requests/pending-requests.component').then(m => m.PendingRequestsComponent),
        canActivate: [authGuard, rolePermissionGuard],
        data: {
          requiredPermission: 'canViewReceivedRequests'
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
