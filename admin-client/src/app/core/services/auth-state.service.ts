import { Injectable, signal, computed } from '@angular/core';

interface AuthUser {
  _id: string;
  email: string;
  username: string;
  role: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

const STORAGE_KEY = 'pumpo_admin_auth';

const EMPTY: AuthState = { token: null, user: null, isAuthenticated: false };

function decodeJwt(token: string): AuthUser | null {
  try {
    const base64Url = token.split('.')[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - base64.length % 4) % 4;
    if (padLength > 0) base64 += '='.repeat(padLength);
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload) as AuthUser;
  } catch {
    return null;
  }
}

function readStorage(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return JSON.parse(raw) as AuthState;
  } catch {
    return EMPTY;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly _auth = signal<AuthState>(this.initialize());

  readonly isAuthenticated = computed(() => this._auth().isAuthenticated);
  readonly user            = computed(() => this._auth().user);
  readonly token           = computed(() => this._auth().token);
  readonly isAdmin         = computed(() => this._auth().user?.role === 'Admin');

  private initialize(): AuthState {
    // Token passed via URL from React login redirect (?token=xxx)
    const params = new URLSearchParams(window.location.search);
    const token  = params.get('token');

    if (token) {
      const user = decodeJwt(token);
      if (user?.role === 'Admin') {
        const state: AuthState = { token, user, isAuthenticated: true };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

        // Remove token from URL without triggering a reload
        const clean = new URL(window.location.href);
        clean.searchParams.delete('token');
        window.history.replaceState({}, '', clean.toString());

        return state;
      }
    }

    // Fall back to Angular's own stored session
    return readStorage();
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._auth.set(EMPTY);
  }
}
