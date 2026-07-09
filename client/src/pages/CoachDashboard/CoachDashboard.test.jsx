// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import CoachDashboard from './index';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../components/layout/MainLayout', () => ({
  default: ({ children, role }) => (
    <div data-testid="main-layout" data-role={role}>
      {children}
    </div>
  ),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCoachDashboard = (childPath = '') =>
  render(
    <MemoryRouter initialEntries={[`/coach/dashboard${childPath}`]}>
      <Routes>
        <Route path="/coach/dashboard" element={<CoachDashboard />}>
          <Route index element={<div data-testid="outlet-content">Dashboard Home</div>} />
          <Route path="clients" element={<div data-testid="outlet-content">Clients Page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachDashboard Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCoachDashboard()).not.toThrow();
    });

    it('renders MainLayout', () => {
      renderCoachDashboard();
      expect(screen.getByTestId('main-layout')).toBeTruthy();
    });

    it('passes role="coach" to MainLayout', () => {
      renderCoachDashboard();
      expect(screen.getByTestId('main-layout').getAttribute('data-role')).toBe('coach');
    });

    it('renders Outlet content for index route', () => {
      renderCoachDashboard();
      expect(screen.getByText('Dashboard Home')).toBeTruthy();
    });

    it('renders Outlet content for nested route', () => {
      renderCoachDashboard('/clients');
      expect(screen.getByText('Clients Page')).toBeTruthy();
    });
  });

});
