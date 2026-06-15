import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';

export const authGuard: CanActivateFn = () => {
  const router    = inject(Router);
  const authState = inject(AuthStateService);

  if (!authState.isAuthenticated() || !authState.isAdmin()) {
    return router.createUrlTree(['/not-found']);
  }

  return true;
};
