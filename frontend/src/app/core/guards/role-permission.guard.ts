import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { RolePermissionsService } from '../services/role-permissions.service';
import { firstValueFrom } from 'rxjs';

export const rolePermissionGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);
  const rolePermissionsService = inject(RolePermissionsService);

  // Get current tenant - if not set, try to load it
  let currentTenant = tenantService.getCurrentTenant();
  
  console.log('[Guard] Current tenant on first check:', currentTenant);
  
  if (!currentTenant) {
    try {
      console.log('[Guard] No current tenant, loading tenants from backend...');
      // Wait for tenants to be loaded
      const tenants = await firstValueFrom(tenantService.loadUserTenants());
      console.log('[Guard] Tenants loaded from backend:', tenants);
      // Get the current tenant after loading
      currentTenant = tenantService.getCurrentTenant();
      console.log('[Guard] Current tenant after loading:', currentTenant);
    } catch (error) {
      console.error('[Guard] Error loading tenants:', error);
      router.navigate(['/login']);
      return false;
    }
  }

  const roleName = currentTenant?.roleName || null;
  const hasTenant = currentTenant !== null;

  console.log('[Guard] Checking access for route:', state.url, 'Role:', roleName, 'Has tenant:', hasTenant);

  // Get permissions for current role
  const permissions = rolePermissionsService.getPermissions(roleName, hasTenant);

  // Check if route has a specific required permission in data
  const requiredPermission = route.data?.['requiredPermission'];
  
  let canAccess = false;
  
  if (requiredPermission) {
    // Check the specific permission from route data
    canAccess = (permissions as any)[requiredPermission] === true;
    console.log('[Guard] Checking permission:', requiredPermission, '=', canAccess);
  } else {
    // Fall back to URL-based checking
    const requestedUrl = state.url;
    canAccess = rolePermissionsService.canAccessRoute(requestedUrl, permissions);
    console.log('[Guard] Checking URL access for:', requestedUrl, '=', canAccess);
  }

  if (!canAccess) {
    console.log('[Guard] Access denied for:', state.url);
    // Store attempted action for access denied page
    const action = route.data?.['action'] || 'cette fonctionnalité';
    localStorage.setItem('attemptedAction', action);
    localStorage.setItem('requiredPermission', requiredPermission || 'unknown');
    
    // Redirect to access denied page
    router.navigate(['/access-denied']);
    return false;
  }

  console.log('[Guard] Access granted for:', state.url);
  return true;
};
