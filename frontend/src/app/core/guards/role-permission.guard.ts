import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { RolePermissionsService } from '../services/role-permissions.service';

export const rolePermissionGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);
  const rolePermissionsService = inject(RolePermissionsService);

  // Get current tenant and role
  const currentTenant = tenantService.getCurrentTenant();
  const roleName = currentTenant?.roleName || null;
  const hasTenant = currentTenant !== null;

  // Get permissions for current role
  const permissions = rolePermissionsService.getPermissions(roleName, hasTenant);

  // Check if route has a specific required permission in data
  const requiredPermission = route.data?.['requiredPermission'];
  
  let canAccess = false;
  
  if (requiredPermission) {
    // Check the specific permission from route data
    canAccess = (permissions as any)[requiredPermission] === true;
  } else {
    // Fall back to URL-based checking
    const requestedUrl = state.url;
    canAccess = rolePermissionsService.canAccessRoute(requestedUrl, permissions);
  }

  if (!canAccess) {
    // Store attempted action for access denied page
    const action = route.data?.['action'] || 'cette fonctionnalité';
    localStorage.setItem('attemptedAction', action);
    localStorage.setItem('requiredPermission', requiredPermission || 'unknown');
    
    // Redirect to access denied page
    router.navigate(['/access-denied']);
    return false;
  }

  return true;
};
