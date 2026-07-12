import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStateService } from '../services/auth-state.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStateService).token();
  let apiBase = (window as any).__PUMPO_API_URL__;
  if (!apiBase || apiBase === 'PUMPO_API_URL_PLACEHOLDER') {
    apiBase = 'http://localhost:8000';
  }
  
  let cloneParams: any = {};
  
  if (req.url.startsWith('/api/')) {
    cloneParams.url = `${apiBase.replace(/\/$/, '')}${req.url}`;
  }
  
  if (token) {
    cloneParams.setHeaders = { Authorization: `Bearer ${token}` };
  }
  
  if (Object.keys(cloneParams).length > 0) {
    return next(req.clone(cloneParams));
  }

  return next(req);
};
