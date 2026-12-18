// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ActivityList from './ActivityList';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

let mockIsRTL = false;

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({ isRTL: mockIsRTL }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderList = (activities = []) => render(<ActivityList activities={activities} />);

const mockActivity = (overrides = {}) => ({
  name: 'John Doe',
  detail: 'Logged Workout',
  time: '2h ago',
  type: 'workout',
  clientId: 'client-1',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ActivityList', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsRTL = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderList([])).not.toThrow();
    });

    it('renders an activity item', () => {
      renderList([mockActivity()]);
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Logged Workout')).toBeTruthy();
      expect(screen.getByText('2h ago')).toBeTruthy();
    });

    it('renders multiple activity items', () => {
      renderList([
        mockActivity({ name: 'Alice Smith' }),
        mockActivity({ name: 'Bob Jones' }),
      ]);
      expect(screen.getByText('Alice Smith')).toBeTruthy();
      expect(screen.getByText('Bob Jones')).toBeTruthy();
    });

    it('renders initials in the avatar', () => {
      renderList([mockActivity({ name: 'Alice Smith' })]);
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('falls back to "?" in the avatar when name is missing', () => {
      renderList([mockActivity({ name: undefined })]);
      expect(screen.getByText('?')).toBeTruthy();
    });

    it('renders nothing when activities is empty', () => {
      const { container } = renderList([]);
      expect(container.querySelectorAll('.MuiAvatar-root').length).toBe(0);
    });
  });

  // ── Navigation — Logs Types ────────────────────────────────────────────────

  describe('Navigation — Logs Types', () => {
    it('navigates to logs with the workout tab for a "workout" type activity', () => {
      renderList([mockActivity({ type: 'workout', clientId: 'client-42' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/logs', {
        state: { clientId: 'client-42', tab: 'workout' },
      });
    });

    it('navigates to logs with the nutrition tab for a "nutrition" type activity', () => {
      renderList([mockActivity({ type: 'nutrition', clientId: 'client-42' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/logs', {
        state: { clientId: 'client-42', tab: 'nutrition' },
      });
    });

    it('navigates to logs with the workout tab for a "log" type activity', () => {
      renderList([mockActivity({ type: 'log', clientId: 'client-7' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/logs', {
        state: { clientId: 'client-7', tab: 'workout' },
      });
    });

    it('navigates to logs with the workout tab for a "checkin" type activity', () => {
      renderList([mockActivity({ type: 'checkin', clientId: 'client-7' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/logs', {
        state: { clientId: 'client-7', tab: 'workout' },
      });
    });
  });

  // ── Navigation — Payment Type ──────────────────────────────────────────────

  describe('Navigation — Payment Type', () => {
    it('navigates to the payments page for a "payment" type activity', () => {
      renderList([mockActivity({ type: 'payment' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/payments');
    });
  });

  // ── Navigation — Other Types ───────────────────────────────────────────────

  describe('Navigation — Other Types', () => {
    it('does not navigate for an unrecognized activity type', () => {
      renderList([mockActivity({ type: 'unknown' })]);
      fireEvent.click(screen.getByText('John Doe'));
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

});
