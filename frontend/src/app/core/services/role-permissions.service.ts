import { Injectable } from '@angular/core';

export interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
  badge?: number;
  hidden?: boolean;
  divider?: boolean;
  dividerLabel?: string;
}

export interface MenuPermissions {
  // Navigation de base
  canAccessHome: boolean;
  canAccessDashboard: boolean;
  
  // Entreprise (Join Requests)
  canJoinCompany: boolean; // Peut envoyer une demande pour rejoindre une entreprise
  canViewMyRequests: boolean; // Peut voir SES demandes envoyées (join requests)
  canViewReceivedRequests: boolean; // Peut voir les demandes reçues pour rejoindre SON entreprise
  canCreateCompany: boolean;
  
  // Invitations
  canViewInvitations: boolean; // Peut voir les invitations reçues (invité par un Business Owner)
  
  // Gestion financière
  canManageInvoices: boolean;
  canManageQuotes: boolean;
  canManageExpenses: boolean;
  canViewPersonalExpenses: boolean;
  canManageBankAccounts: boolean;
  
  // Gestion d'équipe et clients
  canManageUsers: boolean;
  canInviteUsers: boolean;
  canManageRoles: boolean;
  canViewTeam: boolean;
  canViewClients: boolean;
  canManageClients: boolean;
  
  // Gestion des produits et fournisseurs
  canManageProducts: boolean;
  canManageSuppliers: boolean;
  canImportProducts: boolean;
  canImportSuppliers: boolean;
  canManageCustomers: boolean;
  canImportCustomers: boolean;
  
  // Analyses et rapports
  canViewReports: boolean;
  canViewFinancialReports: boolean;
  canViewAllReports: boolean;
  
  // IA et alertes
  canViewAIAlerts: boolean;
  canUseAIFeatures: boolean;
  
  // Tâches
  canViewTasks: boolean;
  canManageTasks: boolean;
  
  // Configuration
  canAccessSettings: boolean;
  canConfigureCompany: boolean;
  canDeleteCompany: boolean;
  
  // Platform Admin
  isPlatformAdmin: boolean;
  canManageTenants: boolean;
  canViewLogs: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RolePermissionsService {
  private rolePermissionsMap: { [role: string]: MenuPermissions } = {
    // USER sans entreprise - Peut créer/rejoindre une entreprise, voir ses demandes et invitations
    'NO_TENANT': {
      canAccessHome: true,
      canAccessDashboard: false,
      canJoinCompany: true, // Peut envoyer une demande pour rejoindre une entreprise
      canViewMyRequests: true, // Peut voir SES demandes envoyées
      canViewReceivedRequests: false, // N'a pas d'entreprise donc pas de demandes reçues
      canCreateCompany: true, // Peut créer une entreprise
      canViewInvitations: true, // Peut voir les invitations reçues pour rejoindre des entreprises
      canManageInvoices: false,
      canManageQuotes: false,
      canManageExpenses: false,
      canViewPersonalExpenses: false,
      canManageBankAccounts: false,
      canManageUsers: false,
      canInviteUsers: false,
      canManageRoles: false,
      canViewTeam: false,
      canViewClients: false,
      canManageClients: false,
      canViewReports: false,
      canViewFinancialReports: false,
      canViewAllReports: false,
      canViewAIAlerts: false,
      canUseAIFeatures: false,
      canViewTasks: false,
      canManageTasks: false,
      canAccessSettings: true,
      canConfigureCompany: false,
      canDeleteCompany: false,
      isPlatformAdmin: false,
      canManageTenants: false,
      canViewLogs: false,
      canManageProducts: false,
      canManageSuppliers: false,
      canImportProducts: false,
      canImportSuppliers: false,
      canManageCustomers: false,
      canImportCustomers: false
    },
    
    // TEAM MEMBER - Accès de base, consultation, collaboration, pas d'admin
    'Team Member': {
      canAccessHome: true,
      canAccessDashboard: true,
      canJoinCompany: true, // Peut rejoindre d'autres entreprises
      canViewMyRequests: true, // Peut voir l'historique de ses demandes envoyées
      canViewReceivedRequests: false, // N'est pas owner, ne gère pas les demandes
      canCreateCompany: false, // Fait déjà partie d'une entreprise
      canViewInvitations: false, // Fait déjà partie d'une entreprise
      canManageInvoices: false,
      canManageQuotes: false,
      canManageExpenses: false,
      canViewPersonalExpenses: true,
      canManageBankAccounts: false,
      canManageUsers: false,
      canInviteUsers: false,
      canManageRoles: false,
      canViewTeam: false,
      canViewClients: true,
      canManageClients: false,
      canViewReports: false,
      canViewFinancialReports: false,
      canViewAllReports: false,
      canViewAIAlerts: false,
      canUseAIFeatures: false,
      canViewTasks: true,
      canManageTasks: false,
      canAccessSettings: true,
      canConfigureCompany: false,
      canDeleteCompany: false,
      isPlatformAdmin: false,
      canManageTenants: false,
      canViewLogs: false,
      canManageProducts: false,
      canManageSuppliers: false,
      canImportProducts: false,
      canImportSuppliers: false,
      canManageCustomers: false,
      canImportCustomers: false
    },
    
    // ACCOUNTANT
    'Accountant': {
      canAccessHome: true,
      canAccessDashboard: true,
      canJoinCompany: true,
      canViewMyRequests: true,
      canViewReceivedRequests: false,
      canCreateCompany: false,
      canManageInvoices: true,
      canManageQuotes: true,
      canManageExpenses: true,
      canViewPersonalExpenses: true,
      canManageBankAccounts: true,
      canViewInvitations: false,
      canManageUsers: false,
      canInviteUsers: false,
      canManageRoles: false,
      canViewTeam: false,
      canViewClients: true,
      canManageClients: true,
      canViewReports: true,
      canViewFinancialReports: true,
      canViewAllReports: true,
      canViewAIAlerts: true,
      canUseAIFeatures: true,
      canViewTasks: true,
      canManageTasks: false,
      canAccessSettings: true,
      canConfigureCompany: false,
      canDeleteCompany: false,
      isPlatformAdmin: false,
      canManageTenants: false,
      canViewLogs: false,
      canManageProducts: true,
      canManageSuppliers: true,
      canImportProducts: true,
      canImportSuppliers: true,
      canManageCustomers: true,
      canImportCustomers: true
    },
    
    // BUSINESS ADMIN
    'Business Admin': {
      canAccessHome: true,
      canAccessDashboard: true,
      canJoinCompany: true,
      canViewMyRequests: true,
      canViewReceivedRequests: true,
      canCreateCompany: false,
      canManageInvoices: true,
      canManageQuotes: true,
      canManageExpenses: true,
      canViewPersonalExpenses: true,
      canManageBankAccounts: true,
      canViewInvitations: false,
      canManageUsers: true,
      canInviteUsers: true,
      canManageRoles: true,
      canViewTeam: true,
      canViewClients: true,
      canManageClients: true,
      canViewReports: true,
      canViewFinancialReports: true,
      canViewAllReports: true,
      canViewAIAlerts: true,
      canUseAIFeatures: true,
      canViewTasks: true,
      canManageTasks: true,
      canAccessSettings: true,
      canConfigureCompany: false,
      canManageProducts: true,
      canManageSuppliers: true,
      canImportProducts: true,
      canImportSuppliers: true,
      canManageCustomers: true,
      canImportCustomers: true,
      canDeleteCompany: false,
      isPlatformAdmin: false,
      canManageTenants: false,
      canViewLogs: false
    },
    
    // BUSINESS OWNER - Tous les droits sur l'entreprise
    'Business Owner': {
      canAccessHome: true,
      canAccessDashboard: true,
      canJoinCompany: true, // Peut rejoindre d'autres entreprises
      canViewMyRequests: true, // Peut voir l'historique de ses demandes
      canViewReceivedRequests: true, // Peut voir et gérer les demandes pour rejoindre SON entreprise
      canCreateCompany: true, // Possède déjà une entreprise
      canViewInvitations: false, // Possède déjà une entreprise
      canManageInvoices: true,
      canManageQuotes: true,
      canManageExpenses: true,
      canViewPersonalExpenses: true,
      canManageBankAccounts: true,
      canManageUsers: true,
      canInviteUsers: true,
      canManageRoles: true,
      canViewTeam: true,
      canViewClients: true,
      canManageClients: true,
      canViewReports: true,
      canViewFinancialReports: true,
      canViewAllReports: true,
      canViewAIAlerts: true,
      canUseAIFeatures: true,
      canViewTasks: true,
      canManageTasks: true,
      canAccessSettings: true,
      canConfigureCompany: true,
      canDeleteCompany: true,
      isPlatformAdmin: false,
      canManageTenants: false,
      canViewLogs: false,
      canManageProducts: true,
      canManageSuppliers: true,
      canImportProducts: true,
      canImportSuppliers: true,
      canManageCustomers: true,
      canImportCustomers: true
    },
    
    // PLATFORM ADMIN
    'Platform Admin': {
      canAccessHome: true,
      canAccessDashboard: true,
      canJoinCompany: true,
      canViewMyRequests: true,
      canViewReceivedRequests: false,
      canCreateCompany: false,
      canManageInvoices: true,
      canManageQuotes: true,
      canManageExpenses: true,
      canViewPersonalExpenses: true,
      canManageBankAccounts: true,
      canViewInvitations: false,
      canManageUsers: true,
      canInviteUsers: true,
      canManageRoles: true,
      canViewTeam: true,
      canViewClients: true,
      canManageClients: true,
      canViewReports: true,
      canViewFinancialReports: true,
      canViewAllReports: true,
      canViewAIAlerts: true,
      canUseAIFeatures: true,
      canViewTasks: true,
      canManageTasks: true,
      canAccessSettings: true,
      canConfigureCompany: true,
      canDeleteCompany: true,
      isPlatformAdmin: true,
      canManageTenants: true,
      canViewLogs: true,
      canManageProducts: true,
      canManageSuppliers: true,
      canImportProducts: true,
      canImportSuppliers: true,
      canManageCustomers: true,
      canImportCustomers: true
    }
  };

  constructor() {}

  /**
   * Get permissions for a specific role
   */
  getPermissions(roleName: string | null, hasTenant: boolean): MenuPermissions {
    if (!hasTenant && roleName !== 'Platform Admin') {
      return this.rolePermissionsMap['NO_TENANT'];
    }
    
    return this.rolePermissionsMap[roleName || 'NO_TENANT'] || this.rolePermissionsMap['NO_TENANT'];
  }

  /**
   * Build menu items based on permissions
   */
  buildMenu(permissions: MenuPermissions, pendingCount: number = 0, receivedCount: number = 0): MenuItem[] {
    const menu: MenuItem[] = [];

    // Accueil (toujours visible)
    if (permissions.canAccessHome) {
      menu.push({
        label: 'Accueil',
        icon: 'home',
        route: '/home'
      });
    }

    // Dashboard (si tenant)
    if (permissions.canAccessDashboard) {
      menu.push({
        label: 'Dashboard',
        icon: 'dashboard',
        route: '/dashboard'
      });
    }

    // Section Entreprise
    if (permissions.canJoinCompany || permissions.canViewMyRequests || permissions.canViewReceivedRequests || permissions.canViewInvitations) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Entreprise'
      });

      if (permissions.canJoinCompany) {
        menu.push({
          label: 'Rejoindre une entreprise',
          icon: 'search',
          route: '/tenant/join'
        });
      }

      if (permissions.canViewMyRequests) {
        menu.push({
          label: 'Mes demandes envoyées',
          icon: 'pending_actions',
          route: '/tenant/my-requests',
          badge: pendingCount
        });
      }

      if (permissions.canViewInvitations) {
        menu.push({
          label: 'Invitations reçues',
          icon: 'mail',
          route: '/tenant/invitations',
          badge: receivedCount
        });
      }

      if (permissions.canViewReceivedRequests) {
        menu.push({
          label: 'Demandes de rejointe',
          icon: 'approval',
          route: '/dashboard/pending-requests',
          badge: receivedCount
        });
      }
    }

    // Section Gestion (si tenant et permissions)
    if (permissions.canAccessDashboard && (
      permissions.canManageInvoices ||
      permissions.canManageExpenses ||
      permissions.canViewPersonalExpenses ||
      permissions.canViewClients ||
      permissions.canViewReports
    )) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Gestion'
      });

      // Factures et Devis (Accountant, Business Admin, Business Owner)
      if (permissions.canManageInvoices || permissions.canManageQuotes) {
        if (permissions.canManageInvoices) {
          menu.push({
            label: 'Factures',
            icon: 'receipt_long',
            route: '/invoices'
          });
        }
        if (permissions.canManageQuotes) {
          menu.push({
            label: 'Devis',
            icon: 'description',
            route: '/quotes'
          });
        }
      }

      // Dépenses
      if (permissions.canManageExpenses) {
        menu.push({
          label: 'Dépenses',
          icon: 'credit_card',
          route: '/expenses'
        });
      } else if (permissions.canViewPersonalExpenses) {
        menu.push({
          label: 'Mes dépenses',
          icon: 'credit_card',
          route: '/my-expenses'
        });
      }

      // Clients
      if (permissions.canManageClients) {
        menu.push({
          label: 'Clients',
          icon: 'business',
          route: '/customers'
        });
      } else if (permissions.canViewClients) {
        menu.push({
          label: 'Clients',
          icon: 'business',
          route: '/customers'
        });
      }

      // Bank Accounts (Team Member és +)
      if (permissions.canManageBankAccounts) {
        menu.push({
          label: 'Comptes bancaires',
          icon: 'account_balance',
          route: '/bank-accounts'
        });
      }

      // Rapports et Analyses
      if (permissions.canViewFinancialReports) {
        menu.push({
          label: 'Analyses',
          icon: 'analytics',
          route: '/reports'
        });
      }

      // Tâches (Team Member et +)
      if (permissions.canViewTasks) {
        menu.push({
          label: 'Tâches',
          icon: 'task_alt',
          route: '/tasks'
        });
      }
    }

    // Section Équipe (Business Admin, Business Owner)
    if (permissions.canManageUsers || permissions.canViewTeam) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Équipe'
      });

      menu.push({
        label: 'Membres',
        icon: 'group',
        route: '/settings/users'
      });

      if (permissions.canManageRoles) {
        menu.push({
          label: 'Rôles personnalisés',
          icon: 'shield',
          route: '/settings/roles'
        });
      }
    }

    // Section Catalogue (Accountant et +)
    if (permissions.canManageProducts || permissions.canManageSuppliers || permissions.canManageCustomers) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Catalogue'
      });

      if (permissions.canManageProducts) {
        menu.push({
          label: 'Produits',
          icon: 'shopping_bag',
          route: '/products'
        });
      }

      if (permissions.canManageSuppliers) {
        menu.push({
          label: 'Fournisseurs',
          icon: 'supervised_user_circle',
          route: '/suppliers'
        });
      }

      if (permissions.canManageCustomers) {
        menu.push({
          label: 'Clients',
          icon: 'person_add',
          route: '/customers'
        });
      }
    }

    // Section IA (Accountant et +)
    if (permissions.canViewAIAlerts) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Intelligence AI'
      });

      menu.push({
        label: 'Alertes IA',
        icon: 'psychology',
        route: '/ai/alerts'
      });

      menu.push({
        label: 'Assistant IA',
        icon: 'smart_toy',
        route: '/ai/assistant'
      });
    }

    // Section Platform Admin
    if (permissions.isPlatformAdmin) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Administration Platform'
      });

      menu.push({
        label: 'Toutes les entreprises',
        icon: 'apartment',
        route: '/admin/tenants'
      });

      menu.push({
        label: 'Logs système',
        icon: 'feed',
        route: '/admin/logs'
      });

      menu.push({
        label: 'Métriques',
        icon: 'monitor_heart',
        route: '/admin/metrics'
      });
    }

    // Spacer avant paramètres
    menu.push({
      label: '',
      icon: '',
      divider: true,
      hidden: true
    });

    // Section Paramètres
    if (permissions.canAccessSettings) {
      menu.push({
        label: '',
        icon: '',
        divider: true,
        dividerLabel: 'Paramètres'
      });

      // Profile - available to all authenticated users
      menu.push({
        label: 'Mon profil',
        icon: 'person',
        route: '/settings/profile'
      });

      // Change password - available to all authenticated users
      menu.push({
        label: 'Mot de passe',
        icon: 'lock',
        route: '/settings/password'
      });

      // Company settings - Business Owner & Business Admin only
      if (permissions.canConfigureCompany) {
        menu.push({
          label: 'Configuration entreprise',
          icon: 'business_center',
          route: '/settings/company'
        });
      }

      // User management - Business Owner & Business Admin only
      if (permissions.canManageUsers) {
        menu.push({
          label: 'Gestion utilisateurs',
          icon: 'manage_accounts',
          route: '/settings/users'
        });
      }
    }

    return menu;
  }

  /**
   * Check if user can access a specific route
   */
  canAccessRoute(route: string, permissions: MenuPermissions): boolean {
    const routePermissionMap: { [key: string]: boolean } = {
      '/home': permissions.canAccessHome,
      '/dashboard': permissions.canAccessDashboard,
      '/tenant/join': permissions.canJoinCompany,
      '/tenant/my-requests': permissions.canViewMyRequests,
      '/dashboard/pending-requests': permissions.canViewReceivedRequests,
      '/invoices': permissions.canManageInvoices,
      '/quotes': permissions.canManageQuotes,
      '/expenses': permissions.canManageExpenses,
      '/my-expenses': permissions.canViewPersonalExpenses,
      '/clients': permissions.canManageClients || permissions.canViewClients,
      '/reports': permissions.canViewReports,
      '/tasks': permissions.canViewTasks,
      '/team': permissions.canViewTeam || permissions.canManageUsers,
      '/team/invite': permissions.canInviteUsers,
      '/settings/roles': permissions.canManageRoles,
      '/ai/alerts': permissions.canViewAIAlerts,
      '/ai/assistant': permissions.canUseAIFeatures,
      '/admin/tenants': permissions.canManageTenants,
      '/admin/logs': permissions.canViewLogs,
      '/admin/metrics': permissions.canViewLogs,
      '/settings': permissions.canAccessSettings,
      '/settings/profile': permissions.canAccessSettings,
      '/settings/password': permissions.canAccessSettings,
      '/settings/company': permissions.canConfigureCompany,
      '/settings/users': permissions.canManageUsers
    };

    return routePermissionMap[route] || false;
  }
}
