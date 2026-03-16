import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { RolePermissionsService } from '../services/role-permissions.service';
import { catchError, map, of, switchMap } from 'rxjs';

export const rolePermissionGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);
  const rolePermissionsService = inject(RolePermissionsService);

  const resolveAccess = () => {
    const currentTenant = tenantService.getCurrentTenant();
    const roleName = currentTenant?.roleName || null;
    const hasTenant = currentTenant !== null;
    const permissions = rolePermissionsService.getPermissions(roleName, hasTenant);
    const requiredPermission = route.data?.['requiredPermission'];

    const canAccess = requiredPermission
      ? (permissions as any)[requiredPermission] === true
      : rolePermissionsService.canAccessRoute(state.url, permissions);

    if (!canAccess) {
      const action = route.data?.['action'] || 'cette fonctionnalité';
      localStorage.setItem('attemptedAction', action);
      localStorage.setItem('requiredPermission', requiredPermission || 'unknown');
      router.navigate(['/access-denied']);
      return false;
    }

    return true;
  };

  if (tenantService.getCurrentTenant()) {
    return resolveAccess();
  }

  return tenantService.loadUserTenants().pipe(
    map(() => resolveAccess()),
    catchError(() => {
      router.navigate(['/access-denied']);
      return of(false);
    })
  );
};
