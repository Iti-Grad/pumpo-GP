// @vitest-environment jsdom
import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthSuccess from './AuthSuccess';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key }),
}));

const mockSetAuth = vi.fn();
const mockClearAuth = vi.fn();
vi.mock('../../store/auth/authSelectors', () => ({
  useAuthActions: () => ({ setAuth: mockSetAuth, clearAuth: mockClearAuth }),
}));

const mockGetProfile = vi.fn();
vi.mock('../../services/auth.service', () => ({
  getProfileService: (...args) => mockGetProfile(...args),
}));

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();
vi.mock('react-hot-toast', () => ({
  default: { error: (...a) => mockToastError(...a), success: (...a) => mockToastSuccess(...a) },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWithToken = (token) => {
  const params = token ? `?token=${token}` : '';
  return render(
    <MemoryRouter initialEntries={[`/auth/success${params}`]}>
      <Routes>
        <Route path="/auth/success" element={<AuthSuccess />} />
      </Routes>
    </MemoryRouter>
  );
};

const mockUser = (role) => ({ id: '1', name: 'Test', role });

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AuthSuccess Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    act(() => { vi.runAllTimers(); });
    vi.useRealTimers();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders loading spinner', () => {
      renderWithToken(null);
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('renders completing authentication message', () => {
      renderWithToken(null);
      const els = screen.getAllByText('auth.completing_authentication');
      expect(els.length).toBeGreaterThan(0);
    });
  });

  // ── No Token ───────────────────────────────────────────────────────────────

  describe('No Token', () => {
    it('shows error toast when no token is provided', () => {
      renderWithToken(null);
      expect(mockToastError).toHaveBeenCalledWith('auth.authentication_failed');
    });

    it('navigates to /login after 1500ms when no token', () => {
      renderWithToken(null);
      act(() => { vi.advanceTimersByTime(1500); });
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  // ── Valid Token - Success ──────────────────────────────────────────────────

  describe('Valid Token - Success', () => {
    it('calls setAuth with token initially', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('User') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockSetAuth).toHaveBeenCalledWith('valid.token.here', null);
    });

    it('calls getProfileService to fetch user profile', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('User') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockGetProfile).toHaveBeenCalled();
    });

    it('calls setAuth with token and user data after profile fetch', async () => {
      const user = mockUser('User');
      mockGetProfile.mockResolvedValue({ data: { data: user } });
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockSetAuth).toHaveBeenCalledWith('valid.token.here', user);
    });

    it('shows success toast after profile fetch', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('User') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockToastSuccess).toHaveBeenCalled();
    });

    it('navigates to /dashboard for User role after 1500ms', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('User') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      act(() => { vi.advanceTimersByTime(1500); });
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('navigates to /coach/dashboard for Coach role after 1500ms', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('Coach') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      act(() => { vi.advanceTimersByTime(1500); });
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
    });

    it('navigates to /coach/dashboard for Admin role after 1500ms', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: mockUser('Admin') } });
      await act(async () => { renderWithToken('valid.token.here'); });
      act(() => { vi.advanceTimersByTime(1500); });
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
    });
  });

  // ── Valid Token - Failure ──────────────────────────────────────────────────

  describe('Valid Token - Profile Fetch Failure', () => {
    it('calls clearAuth when profile fetch fails', async () => {
      mockGetProfile.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockClearAuth).toHaveBeenCalled();
    });

    it('shows error toast when profile fetch fails', async () => {
      mockGetProfile.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockToastError).toHaveBeenCalledWith('auth.authentication_failed');
    });

    it('navigates to /login when profile fetch fails after 1500ms', async () => {
      mockGetProfile.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken('valid.token.here'); });
      act(() => { vi.advanceTimersByTime(1500); });
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('calls clearAuth when profile returns no user data', async () => {
      mockGetProfile.mockResolvedValue({ data: { data: null } });
      await act(async () => { renderWithToken('valid.token.here'); });
      expect(mockClearAuth).toHaveBeenCalled();
    });
  });

});
