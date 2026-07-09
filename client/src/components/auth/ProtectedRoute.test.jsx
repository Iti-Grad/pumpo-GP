// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ProtectedRoute from './ProtectedRoute';

// ─── Mocks ────────────────────────────────────────────────────────────────────

let mockLocation = { pathname: '/dashboard' };

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useLocation: () => mockLocation,
    Navigate: ({ to, replace, state }) => (
      <div
        data-testid="navigate"
        data-to={to}
        data-replace={String(replace)}
        data-state={state ? JSON.stringify(state) : ''}
      />
    ),
  };
});

let mockIsAuthenticated = false;
let mockRole = null;

vi.mock('../../store/auth/authSelectors', () => ({
  useIsAuthenticated: () => mockIsAuthenticated,
  useUserRole: () => mockRole,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderProtectedRoute = (props = {}) =>
  render(
    <ProtectedRoute {...props}>
      <div data-testid="protected-content">Secret content</div>
    </ProtectedRoute>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ProtectedRoute', () => {

  const originalLocation = window.location;

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthenticated = false;
    mockRole = null;
    mockLocation = { pathname: '/dashboard' };
    delete window.location;
    window.location = { href: '' };
  });

  afterEach(() => {
    cleanup();
    window.location = originalLocation;
    vi.unstubAllEnvs();
  });

  // ── Not Authenticated ──────────────────────────────────────────────────────

  describe('Not Authenticated', () => {
    it('redirects to /login when not authenticated', () => {
      mockIsAuthenticated = false;
      renderProtectedRoute();
      const nav = screen.getByTestId('navigate');
      expect(nav.dataset.to).toBe('/login');
    });

    it('uses replace navigation when redirecting to login', () => {
      mockIsAuthenticated = false;
      renderProtectedRoute();
      const nav = screen.getByTestId('navigate');
      expect(nav.dataset.replace).toBe('true');
    });

    it('preserves the current location in state when redirecting to login', () => {
      mockIsAuthenticated = false;
      mockLocation = { pathname: '/workouts' };
      renderProtectedRoute();
      const nav = screen.getByTestId('navigate');
      expect(JSON.parse(nav.dataset.state)).toEqual({ from: { pathname: '/workouts' } });
    });

    it('does not render protected content when not authenticated', () => {
      mockIsAuthenticated = false;
      renderProtectedRoute();
      expect(screen.queryByTestId('protected-content')).toBeNull();
    });
  });

  // ── Admin Role ─────────────────────────────────────────────────────────────

  describe('Admin Role', () => {
    it('redirects an Admin user to the admin app URL from env', () => {
      vi.stubEnv('VITE_ADMIN_URL', 'https://admin.pumpo.app');
      mockIsAuthenticated = true;
      mockRole = 'Admin';
      renderProtectedRoute();
      expect(window.location.href).toBe('https://admin.pumpo.app');
    });

    it('falls back to localhost:4200 when VITE_ADMIN_URL is not set', () => {
      vi.stubEnv('VITE_ADMIN_URL', '');
      mockIsAuthenticated = true;
      mockRole = 'Admin';
      renderProtectedRoute();
      expect(window.location.href).toBe('http://localhost:4200');
    });

    it('renders nothing for an Admin user', () => {
      mockIsAuthenticated = true;
      mockRole = 'Admin';
      const { container } = renderProtectedRoute();
      expect(container.innerHTML).toBe('');
    });

    it('does not render a Navigate element for an Admin user', () => {
      mockIsAuthenticated = true;
      mockRole = 'Admin';
      renderProtectedRoute();
      expect(screen.queryByTestId('navigate')).toBeNull();
    });
  });

  // ── Role Restriction ───────────────────────────────────────────────────────

  describe('Role Restriction', () => {
    it('redirects to /unauthorized when role is not in allowedRoles', () => {
      mockIsAuthenticated = true;
      mockRole = 'Coach';
      renderProtectedRoute({ allowedRoles: ['Customer'] });
      const nav = screen.getByTestId('navigate');
      expect(nav.dataset.to).toBe('/unauthorized');
    });

    it('does not render protected content when role is disallowed', () => {
      mockIsAuthenticated = true;
      mockRole = 'Coach';
      renderProtectedRoute({ allowedRoles: ['Customer'] });
      expect(screen.queryByTestId('protected-content')).toBeNull();
    });

    it('renders children when role is in allowedRoles', () => {
      mockIsAuthenticated = true;
      mockRole = 'Customer';
      renderProtectedRoute({ allowedRoles: ['Customer', 'Coach'] });
      expect(screen.getByTestId('protected-content')).toBeTruthy();
    });

    it('renders children when no allowedRoles restriction is given', () => {
      mockIsAuthenticated = true;
      mockRole = 'Coach';
      renderProtectedRoute();
      expect(screen.getByTestId('protected-content')).toBeTruthy();
    });
  });

  // ── Access Granted ─────────────────────────────────────────────────────────

  describe('Access Granted', () => {
    it('renders the children for an authenticated, allowed Customer', () => {
      mockIsAuthenticated = true;
      mockRole = 'Customer';
      renderProtectedRoute({ allowedRoles: ['Customer'] });
      expect(screen.getByText('Secret content')).toBeTruthy();
    });

    it('does not render a Navigate element when access is granted', () => {
      mockIsAuthenticated = true;
      mockRole = 'Customer';
      renderProtectedRoute({ allowedRoles: ['Customer'] });
      expect(screen.queryByTestId('navigate')).toBeNull();
    });
  });

});
