import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';

export const authGuard: CanActivateFn = () => {
  const router    = inject(Router);
  const authState = inject(AuthStateService);

  if (!authState.isAuthenticated() || !authState.isAdmin()) {
    // Redirect unauthenticated/unauthorized users to the client login page
    let reactAppUrl = (window as any).__PUMPO_CLIENT_URL__;
    if (!reactAppUrl || reactAppUrl === 'PUMPO_CLIENT_URL_PLACEHOLDER') {
      reactAppUrl = (window.location.port === '' || window.location.port === '80')
        ? window.location.origin
        : 'http://localhost:5173';
    }
    window.location.href = `${reactAppUrl}/login`;
    return false;
  }

  return true;
};
