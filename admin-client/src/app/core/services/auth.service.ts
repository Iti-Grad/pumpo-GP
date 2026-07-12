import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthStateService } from './auth-state.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http      = inject(HttpClient);
  private authState = inject(AuthStateService);
  private reactAppUrl = (window as any).__PUMPO_CLIENT_URL__ && (window as any).__PUMPO_CLIENT_URL__ !== 'PUMPO_CLIENT_URL_PLACEHOLDER'
    ? (window as any).__PUMPO_CLIENT_URL__
    : ((window.location.port === '' || window.location.port === '80')
      ? window.location.origin
      : 'http://localhost:5173');

  logout(): void {
    this.http.post('/api/v1/auth/logout', {}, { withCredentials: true }).subscribe({
      complete: () => this.clearAndRedirect(),
      error:    () => this.clearAndRedirect(),
    });
  }

  private clearAndRedirect(): void {
    this.authState.clear();
    window.location.href = `${this.reactAppUrl}/login`;
  }
}
