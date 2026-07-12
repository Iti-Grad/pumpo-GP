import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';

export const authGuard: CanActivateFn = () => {
  const router    = inject(Router);
  const authState = inject(AuthStateService);

  if (!authState.isAuthenticated() || !authState.isAdmin()) {
    // Redirect unauthenticated/unauthorized users to the client login page
    window.location.href = 'https://client-production-eaeb.up.railway.app/login';
    return false;
  }

  return true;
};
