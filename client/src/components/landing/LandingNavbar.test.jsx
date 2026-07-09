// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LandingNavbar from './LandingNavbar';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

const mockSetLang = vi.fn();
let mockLang = 'en';
vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    lang: mockLang,
    setLang: mockSetLang,
    isRTL: false,
  }),
}));

let mockAuthState = { isAuthenticated: false, user: null };
vi.mock('../../store/auth/authStore', () => ({
  default: () => mockAuthState,
}));

// Mock IntersectionObserver (not implemented in jsdom)
class MockIntersectionObserver {
  constructor(callback) { this.callback = callback; }
  observe() {}
  disconnect() {}
  unobserve() {}
}

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <LandingNavbar />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LandingNavbar Component', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockLang = 'en';
    mockAuthState = { isAuthenticated: false, user: null };
    global.IntersectionObserver = MockIntersectionObserver;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderNavbar()).not.toThrow();
    });

    it('renders the PUMPO logo', () => {
      renderNavbar();
      expect(screen.getByText('PUMPO')).toBeTruthy();
    });

    it('renders nav items (home, features, coaches)', () => {
      renderNavbar();
      expect(screen.getByText('landing.navbar.home')).toBeTruthy();
      expect(screen.getByText('landing.navbar.features')).toBeTruthy();
      expect(screen.getByText('landing.navbar.coaches')).toBeTruthy();
    });

    it('renders the language toggle showing AR when lang is en', () => {
      renderNavbar();
      expect(screen.getByText('AR')).toBeTruthy();
    });

    it('renders the language toggle showing EN when lang is ar', () => {
      mockLang = 'ar';
      renderNavbar();
      expect(screen.getByText('EN')).toBeTruthy();
    });
  });

  // ── Logo Navigation ────────────────────────────────────────────────────────

  describe('Logo Navigation', () => {
    it('logo links to /landing', () => {
      renderNavbar();
      const logo = screen.getByText('PUMPO');
      expect(logo).toHaveAttribute('href', '/landing');
    });
  });

  // ── Nav Item Links ─────────────────────────────────────────────────────────

  describe('Nav Item Links', () => {
    it('home links to /landing', () => {
      renderNavbar();
      expect(screen.getByText('landing.navbar.home')).toHaveAttribute('href', '/landing');
    });

    it('coaches links to /coaches', () => {
      renderNavbar();
      expect(screen.getByText('landing.navbar.coaches')).toHaveAttribute('href', '/coaches');
    });

    it('features links to /landing#features', () => {
      renderNavbar();
      expect(screen.getByText('landing.navbar.features')).toHaveAttribute('href', '/landing#features');
    });
  });

  // ── Language Toggle ────────────────────────────────────────────────────────

  describe('Language Toggle', () => {
    it('calls setLang with "ar" when current lang is "en"', () => {
      mockLang = 'en';
      renderNavbar();
      fireEvent.click(screen.getByText('AR'));
      expect(mockSetLang).toHaveBeenCalledWith('ar');
    });

    it('calls setLang with "en" when current lang is "ar"', () => {
      mockLang = 'ar';
      renderNavbar();
      fireEvent.click(screen.getByText('EN'));
      expect(mockSetLang).toHaveBeenCalledWith('en');
    });
  });

  // ── Unauthenticated State ──────────────────────────────────────────────────

  describe('Unauthenticated State', () => {
    it('shows Login link when not authenticated', () => {
      mockAuthState = { isAuthenticated: false, user: null };
      renderNavbar();
      expect(screen.getByText('landing.navbar.login')).toBeTruthy();
    });

    it('shows Join Now button when not authenticated', () => {
      mockAuthState = { isAuthenticated: false, user: null };
      renderNavbar();
      expect(screen.getByText('landing.navbar.join_now')).toBeTruthy();
    });

    it('Login link points to /login', () => {
      mockAuthState = { isAuthenticated: false, user: null };
      renderNavbar();
      expect(screen.getByText('landing.navbar.login')).toHaveAttribute('href', '/login');
    });

    it('Join Now button links to /register', () => {
      mockAuthState = { isAuthenticated: false, user: null };
      renderNavbar();
      const joinBtn = screen.getByText('landing.navbar.join_now').closest('a');
      expect(joinBtn).toHaveAttribute('href', '/register');
    });

    it('does not show account avatar when not authenticated', () => {
      mockAuthState = { isAuthenticated: false, user: null };
      renderNavbar();
      expect(screen.queryByText('My Account')).toBeNull();
    });
  });

  // ── Authenticated State ────────────────────────────────────────────────────

  describe('Authenticated State', () => {
    it('shows account button when authenticated', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'User', profile: { fullName: 'Ahmed Mohamed' } },
      };
      renderNavbar();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
    });

    it('does not show Login link when authenticated', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'User' },
      };
      renderNavbar();
      expect(screen.queryByText('landing.navbar.login')).toBeNull();
    });

    it('does not show Join Now when authenticated', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'User' },
      };
      renderNavbar();
      expect(screen.queryByText('landing.navbar.join_now')).toBeNull();
    });

    it('shows "My Dashboard" label for regular User role', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'User' },
      };
      renderNavbar();
      expect(screen.getByText('My Dashboard')).toBeTruthy();
    });

    it('shows "Coach Dashboard" label for Coach role', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'Coach' },
      };
      renderNavbar();
      expect(screen.getByText('Coach Dashboard')).toBeTruthy();
    });

    it('navigates to /dashboard when clicked as regular User', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'User' },
      };
      renderNavbar();
      fireEvent.click(screen.getByText('My Dashboard'));
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('navigates to /coach/dashboard when clicked as Coach', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed', role: 'Coach' },
      };
      renderNavbar();
      fireEvent.click(screen.getByText('Coach Dashboard'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
    });

    it('shows username fallback when no fullName is set', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'ahmed123', role: 'User', profile: {} },
      };
      renderNavbar();
      expect(screen.getByText('ahmed123')).toBeTruthy();
    });

    it('shows first letter of username in avatar', () => {
      mockAuthState = {
        isAuthenticated: true,
        user: { username: 'zainab', role: 'User' },
      };
      renderNavbar();
      expect(screen.getByText('Z')).toBeTruthy();
    });
  });

});
