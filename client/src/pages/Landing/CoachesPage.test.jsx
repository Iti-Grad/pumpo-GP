// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CoachesPage from './CoachesPage';

// ─── Mocks ────────────────────────────────────────────────────────────────────

// IMPORTANT: the mock factory below runs ONCE when the module is first
// imported, so `t` is created a single time and keeps the same reference
// across every call to useLanguage(). This matters because the real
// component does `useCallback(loadCoaches, [t])` — if `t` were a brand new
// function on every render (e.g. defined inline in the returned object),
// loadCoaches would change identity every render, retriggering the
// `useEffect(() => { loadCoaches('') }, [loadCoaches])` effect forever and
// causing an infinite render loop that hangs every test using act().
vi.mock('../../context/LanguageContext', () => {
  const t = (key, opts) => (opts?.count ? `${key} ${opts.count}` : key);
  return {
    useLanguage: () => ({ t, isRTL: false }),
  };
});

vi.mock('../../components/landing/LandingNavbar', () => ({
  default: () => <div data-testid="landing-navbar" />,
}));

vi.mock('../../components/landing/LandingFooter', () => ({
  default: () => <div data-testid="landing-footer" />,
}));

vi.mock('../../components/landing/CoachCard', () => ({
  default: ({ coach }) => (
    <div data-testid={`coach-card-${coach._id}`}>
      <span>{coach.name}</span>
    </div>
  ),
}));

const mockFetchCoaches = vi.fn();
vi.mock('../../services/coaches.service', () => ({
  fetchCoachesService: (...args) => mockFetchCoaches(...args),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCoachesPage = () =>
  render(
    <MemoryRouter>
      <CoachesPage />
    </MemoryRouter>
  );

const mockCoach = (id, name = `Coach ${id}`) => ({ _id: id, name });

const mockSuccess = (coaches = []) =>
  mockFetchCoaches.mockResolvedValue({ data: { data: { docs: coaches } } });

const mockError = () =>
  mockFetchCoaches.mockRejectedValue(new Error('Network error'));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachesPage', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(true).toBeTruthy();
    });

    it('renders LandingNavbar', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(screen.getByTestId('landing-navbar')).toBeTruthy();
    });

    it('renders LandingFooter', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(screen.getByTestId('landing-footer')).toBeTruthy();
    });

    it('renders page headline', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(screen.getByText('coaches.world_class_coaches')).toBeTruthy();
    });

    it('renders find your coach label', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(screen.getByText('coaches.find_your_coach')).toBeTruthy();
    });

    it('renders search input', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(screen.getByPlaceholderText('coaches.search_placeholder')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows loading spinner initially', () => {
      mockFetchCoaches.mockImplementation(() => new Promise(() => {}));
      renderCoachesPage();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('hides loading spinner after data loads', async () => {
      mockSuccess([mockCoach('1')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeNull();
      });
    });
  });

  // ── Error State ────────────────────────────────────────────────────────────

  describe('Error State', () => {
    it('shows error message when fetch fails', async () => {
      mockError();
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('coaches.error_loading_coaches')).toBeTruthy();
      });
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows no coaches found message when empty', async () => {
      mockSuccess([]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('coaches.no_coaches_found')).toBeTruthy();
      });
    });

    it('shows search emoji when no coaches found', async () => {
      mockSuccess([]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('🔍')).toBeTruthy();
      });
    });
  });

  // ── Coaches List ───────────────────────────────────────────────────────────

  describe('Coaches List', () => {
    it('renders coach cards when coaches exist', async () => {
      mockSuccess([mockCoach('1'), mockCoach('2')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByTestId('coach-card-1')).toBeTruthy();
        expect(screen.getByTestId('coach-card-2')).toBeTruthy();
      });
    });

    it('renders correct count of coach cards', async () => {
      mockSuccess([mockCoach('1'), mockCoach('2'), mockCoach('3')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getAllByTestId(/^coach-card-/).length).toBe(3);
      });
    });

    it('shows coaches_found_one for single coach', async () => {
      mockSuccess([mockCoach('1')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('coaches.coaches_found_one')).toBeTruthy();
      });
    });

    it('shows coaches count for multiple coaches', async () => {
      mockSuccess([mockCoach('1'), mockCoach('2'), mockCoach('3')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('coaches.coaches_found 3')).toBeTruthy();
      });
    });

    it('renders coach names', async () => {
      mockSuccess([mockCoach('1', 'Ahmed Coach')]);
      await act(async () => { renderCoachesPage(); });
      await waitFor(() => {
        expect(screen.getByText('Ahmed Coach')).toBeTruthy();
      });
    });
  });

  // ── Search ─────────────────────────────────────────────────────────────────

  describe('Search', () => {
    it('calls fetchCoachesService with search term after debounce', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });

      vi.useFakeTimers();
      try {
        const input = screen.getByPlaceholderText('coaches.search_placeholder');
        fireEvent.change(input, { target: { value: 'ahmed' } });

        await act(async () => {
          vi.advanceTimersByTime(400);
        });

        expect(mockFetchCoaches).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'ahmed' })
        );
      } finally {
        vi.useRealTimers();
      }
    });

    it('accepts text input in search field', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      const input = screen.getByPlaceholderText('coaches.search_placeholder');
      fireEvent.change(input, { target: { value: 'Sara' } });
      expect(input.value).toBe('Sara');
    });

    it('does not call fetch immediately on typing', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });

      vi.useFakeTimers();
      try {
        const callsBefore = mockFetchCoaches.mock.calls.length;
        const input = screen.getByPlaceholderText('coaches.search_placeholder');
        fireEvent.change(input, { target: { value: 'test' } });
        expect(mockFetchCoaches.mock.calls.length).toBe(callsBefore);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  // ── Service Calls ──────────────────────────────────────────────────────────

  describe('Service Calls', () => {
    it('calls fetchCoachesService on mount', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(mockFetchCoaches).toHaveBeenCalledWith(
        expect.objectContaining({ limit: 50 })
      );
    });

    it('calls fetchCoachesService with empty search on mount', async () => {
      mockSuccess();
      await act(async () => { renderCoachesPage(); });
      expect(mockFetchCoaches).toHaveBeenCalledWith(
        expect.objectContaining({ search: '' })
      );
    });
  });

});
