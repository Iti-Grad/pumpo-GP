// @vitest-environment jsdom
import { render, screen, act, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import VerifyEmail from './VerifyEmail';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

const mockVerifyEmail = vi.fn();
vi.mock('../../services/auth.service', () => ({
  verifyEmailService: (...args) => mockVerifyEmail(...args),
}));

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();
vi.mock('react-hot-toast', () => ({
  default: { error: (...a) => mockToastError(...a), success: (...a) => mockToastSuccess(...a) },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWithToken = (token = 'test-token') =>
  render(
    <MemoryRouter initialEntries={[`/verify-email/${token}`]}>
      <Routes>
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
      </Routes>
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('VerifyEmail Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    act(() => { vi.runAllTimers(); });
    vi.useRealTimers();
    cleanup();
  });

  // ── Rendering (Loading State) ──────────────────────────────────────────────

  describe('Rendering - Loading State', () => {
    it('renders loading spinner initially', () => {
      mockVerifyEmail.mockImplementation(() => new Promise(() => {}));
      renderWithToken();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('renders verifying message initially', () => {
      mockVerifyEmail.mockImplementation(() => new Promise(() => {}));
      renderWithToken();
      const els = screen.getAllByText('Verifying your email...');
      expect(els.length).toBeGreaterThan(0);
    });

    it('does not show success message while loading', () => {
      mockVerifyEmail.mockImplementation(() => new Promise(() => {}));
      renderWithToken();
      expect(screen.queryByText(/Email Verified/i)).toBeNull();
    });

    it('does not show error message while loading', () => {
      mockVerifyEmail.mockImplementation(() => new Promise(() => {}));
      renderWithToken();
      expect(screen.queryByText(/Verification failed/i)).toBeNull();
    });
  });

  // ── Success State ──────────────────────────────────────────────────────────

  describe('Success State', () => {
    it('shows success message after verification', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken(); });
      expect(screen.getAllByText(/Email Verified/i).length).toBeGreaterThan(0);
    });

    it('shows success toast after verification', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken(); });
      expect(mockToastSuccess).toHaveBeenCalledWith('Email verified successfully!');
    });

    it('calls verifyEmailService with the token from URL', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken('my-special-token'); });
      expect(mockVerifyEmail).toHaveBeenCalledWith('my-special-token');
    });

    it('navigates to /login after 2000ms on success', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken(); });
      act(() => { vi.advanceTimersByTime(2000); });
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('does not navigate before 2000ms', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken(); });
      act(() => { vi.advanceTimersByTime(1000); });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('hides loading spinner after success', async () => {
      mockVerifyEmail.mockResolvedValue({});
      await act(async () => { renderWithToken(); });
      expect(screen.queryAllByText('Verifying your email...').length).toBe(0);
    });
  });

  // ── Error State ────────────────────────────────────────────────────────────

  describe('Error State', () => {
    it('shows error message when verification fails', async () => {
      mockVerifyEmail.mockRejectedValue({ response: { data: { message: 'Token expired' } } });
      await act(async () => { renderWithToken(); });
      expect(screen.getAllByText(/Verification failed/i).length).toBeGreaterThan(0);
    });

    it('shows error toast with server message when available', async () => {
      mockVerifyEmail.mockRejectedValue({ response: { data: { message: 'Token expired' } } });
      await act(async () => { renderWithToken(); });
      expect(mockToastError).toHaveBeenCalledWith('Token expired');
    });

    it('shows fallback error toast when no server message', async () => {
      mockVerifyEmail.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken(); });
      expect(mockToastError).toHaveBeenCalledWith('Verification failed');
    });

    it('does not navigate to /login on error', async () => {
      mockVerifyEmail.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken(); });
      act(() => { vi.advanceTimersByTime(2000); });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('hides loading spinner after error', async () => {
      mockVerifyEmail.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken(); });
      expect(screen.queryAllByText('Verifying your email...').length).toBe(0);
    });

    it('does not show success message on error', async () => {
      mockVerifyEmail.mockRejectedValue(new Error('Network error'));
      await act(async () => { renderWithToken(); });
      expect(screen.queryAllByText(/Email Verified/i).length).toBe(0);
    });
  });

});
