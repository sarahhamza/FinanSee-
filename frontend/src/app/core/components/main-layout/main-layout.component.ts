import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TenantService } from '../../services/tenant.service';
import { AuthService } from '../../services/auth.service';
import { RolePermissionsService, MenuItem, MenuPermissions } from '../../services/role-permissions.service';
import { UserTenant } from '../../models/tenant.models';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit {
  isSidebarCollapsed = false;
  showUserMenu = false;
  showTenantMenu = false;
  showNotifications = false;
  
  currentTenant: UserTenant | null = null;
  userTenants: UserTenant[] = [];
  
  userName = '';
  userEmail = '';
  userInitials = '';
  userPhoto: string | null = null;
  
  pendingCount = 0;
  receivedCount = 0;
  notificationCount = 3;
  
  isBusinessOwner = false;
  
  // Menu system
  menuItems: MenuItem[] = [];
  permissions: MenuPermissions | null = null;
  currentRole: string | null = null;

  constructor(
    private tenantService: TenantService,
    private authService: AuthService,
    private rolePermissionsService: RolePermissionsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadTenants();
    
    // Subscribe to current tenant changes
    this.tenantService.currentTenant$.subscribe(tenant => {
      this.currentTenant = tenant;
      this.checkUserRole();
      this.updateMenu();
    });

    // Subscribe to user tenants changes
    this.tenantService.userTenants$.subscribe(tenants => {
      this.userTenants = tenants;
      this.updateMenu();
    });
  }

  loadUserInfo(): void {
    const user = this.authService.getStoredUser() || {};
    const firstName = user.firstName?.trim?.() || '';
    const lastName = user.lastName?.trim?.() || '';
    const fullName = `${firstName} ${lastName}`.trim();

    this.userName = fullName || user.name || user.email || 'Utilisateur';
    this.userEmail = user.email || '';
    this.userInitials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || (this.userName[0] || 'U').toUpperCase();
    this.userPhoto = localStorage.getItem('userPhoto');
  }

  loadTenants(): void {
    this.tenantService.loadUserTenants();
  }

  checkUserRole(): void {
    if (this.currentTenant) {
      this.currentRole = this.currentTenant.roleName;
      this.isBusinessOwner = this.currentTenant.roleName === 'Business Owner';
    } else {
      this.currentRole = null;
      this.isBusinessOwner = false;
    }
  }

  updateMenu(): void {
    const hasTenant = this.currentTenant !== null;
    
    // Get permissions based on current role
    this.permissions = this.rolePermissionsService.getPermissions(
      this.currentRole,
      hasTenant
    );
    
    // Build menu items
    this.menuItems = this.rolePermissionsService.buildMenu(
      this.permissions,
      this.pendingCount,
      this.receivedCount
    );
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showTenantMenu = false;
  }

  toggleTenantMenu(): void {
    this.showTenantMenu = !this.showTenantMenu;
    this.showUserMenu = false;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.router.navigate(['/ai/alerts']);
    }
  }

  switchTenant(tenant: UserTenant, event: Event): void {
    event.preventDefault();
    this.tenantService.setCurrentTenant(tenant);
    this.showTenantMenu = false;
    this.router.navigate(['/dashboard']);
  }

  logout(event: Event): void {
    event.preventDefault();
    // Nettoyer les données de tenant
    this.tenantService.clearTenantData();
    // Nettoyer l'authentification
    this.authService.logout();
    // Rediriger vers login
    this.router.navigate(['/login']);
  }

  navigateToProfile(event?: Event): void {
    event?.preventDefault();
    this.showUserMenu = false;
    this.router.navigate(['/settings/profile']);
  }

  navigateToAlerts(event?: Event): void {
    event?.preventDefault();
    this.showUserMenu = false;
    this.router.navigate(['/ai/alerts']);
  }

  navigateToHelp(): void {
    this.router.navigate(['/info/help']);
  }
}
