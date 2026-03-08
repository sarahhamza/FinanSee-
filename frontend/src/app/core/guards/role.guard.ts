import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { map } from 'rxjs/operators';

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);

  const requiredRoles = route.data['roles'] as string[];
  const action = route.data['action'] as string;

  return tenantService.currentTenant$.pipe(
    map(tenant => {
      if (!tenant) {
        router.navigate(['/home']);
        return false;
      }

      if (requiredRoles && !requiredRoles.includes(tenant.roleName)) {
        router.navigate(['/access-denied'], {
          queryParams: {
            requiredRole: requiredRoles.join(' ou '),
            action: action || 'cette fonctionnalité'
          }
        });
        return false;
      }

      return true;
    })
  );
};

export const ownerGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);

  return tenantService.currentTenant$.pipe(
    map(tenant => {
      if (!tenant) {
        router.navigate(['/home']);
        return false;
      }

      if (tenant.roleName !== 'Business Owner') {
        router.navigate(['/access-denied'], {
          queryParams: {
            requiredRole: 'Business Owner',
            action: route.data['action'] || 'cette fonctionnalité'
          }
        });
        return false;
      }

      return true;
    })
  );
};

export const adminOrOwnerGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);

  return tenantService.currentTenant$.pipe(
    map(tenant => {
      if (!tenant) {
        router.navigate(['/home']);
        return false;
      }

      const allowedRoles = ['Business Owner', 'Admin'];
      if (!allowedRoles.includes(tenant.roleName)) {
        router.navigate(['/access-denied'], {
          queryParams: {
            requiredRole: 'Business Owner ou Admin',
            action: route.data['action'] || 'cette fonctionnalité'
          }
        });
        return false;
      }

      return true;
    })
  );
};
