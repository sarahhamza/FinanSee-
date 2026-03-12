import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { map } from 'rxjs/operators';

/**
 * Guard pour les utilisateurs sans entreprise (NO_TENANT)
 * Permet l'accès aux routes pour les utilisateurs qui n'ont pas encore créé ou rejoint d'entreprise
 * Redirige vers le dashboard si l'utilisateur a déjà une entreprise
 */
export const noTenantGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);

  return tenantService.currentTenant$.pipe(
    map(tenant => {
      // Si l'utilisateur n'a pas de tenant, il peut accéder à cette route
      if (!tenant) {
        return true;
      }
      
      // Si l'utilisateur a déjà un tenant, rediriger vers le dashboard
      router.navigate(['/dashboard']);
      return false;
    })
  );
};

/**
 * Guard pour les routes qui nécessitent un tenant
 * Redirige vers /home si l'utilisateur n'a pas de tenant
 */
export const requireTenantGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const tenantService = inject(TenantService);

  return tenantService.currentTenant$.pipe(
    map(tenant => {
      if (tenant) {
        return true;
      }
      
      // Si pas de tenant, rediriger vers l'accueil
      router.navigate(['/home']);
      return false;
    })
  );
};
