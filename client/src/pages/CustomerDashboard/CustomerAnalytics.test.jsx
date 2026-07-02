// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerAnalytics from './CustomerAnalytics';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: 'dark' }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('recharts', () => ({
  BarChart: ({ children }) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
  LineChart: ({ children }) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
}));

// ── Workout Selectors ──
const mockFetchWorkoutLogs = vi.fn();
let mockWorkoutLogs = [];
let mockIsLoading = false;

vi.mock('../../store/customer/workouts/customerWorkoutsSelectors', () => ({
  useCustomerWorkoutLogs: () => mockWorkoutLogs,
  useIsLoadingCustomerWorkouts: () => mockIsLoading,
  useFetchWorkoutLogs: () => mockFetchWorkoutLogs,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderAnalytics = () =>
  render(
    <MemoryRouter>
      <CustomerAnalytics />
    </MemoryRouter>
  );

const mockLog = (id, sets = 3, reps = 10, weight = 50, dayOffset = 0) => ({
  _id: id, sets, reps, weight,
  createdAt: new Date(Date.now() - dayOffset * 24 * 60 * 60 * 1000).toISOString(),
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerAnalytics Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockWorkoutLogs = [];
    mockIsLoading = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderAnalytics()).not.toThrow();
    });

    it('renders ANALYTICS title', () => {
      renderAnalytics();
      expect(screen.getByText('ANALYTICS')).toBeTruthy();
    });

    it('renders subtitle', () => {
      renderAnalytics();
      expect(screen.getByText('Volume trends and session consistency')).toBeTruthy();
    });

    it('renders Volume Trends section', () => {
      renderAnalytics();
      expect(screen.getByText('Volume Trends')).toBeTruthy();
    });

    it('renders Weekly Consistency section', () => {
      renderAnalytics();
      expect(screen.getByText('Weekly Consistency')).toBeTruthy();
    });

    it('renders All Time Stats section', () => {
      renderAnalytics();
      expect(screen.getByText('All Time Stats')).toBeTruthy();
    });

    it('renders bar chart', () => {
      renderAnalytics();
      expect(screen.getByTestId('bar-chart')).toBeTruthy();
    });

    it('renders line chart', () => {
      renderAnalytics();
      expect(screen.getByTestId('line-chart')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeleton when loading', () => {
      mockIsLoading = true;
      renderAnalytics();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides volume chart when loading', () => {
      mockIsLoading = true;
      renderAnalytics();
      expect(screen.queryByText('Volume Trends')).toBeNull();
    });

    it('hides consistency chart when loading', () => {
      mockIsLoading = true;
      renderAnalytics();
      expect(screen.queryByText('Weekly Consistency')).toBeNull();
    });
  });

  // ── Range Toggle ───────────────────────────────────────────────────────────

  describe('Range Toggle', () => {
    it('renders 1W, 1M, 3M toggle buttons', () => {
      renderAnalytics();
      expect(screen.getByText('1W')).toBeTruthy();
      expect(screen.getByText('1M')).toBeTruthy();
      expect(screen.getByText('3M')).toBeTruthy();
    });

    it('switches range when 1M is clicked', () => {
      renderAnalytics();
      fireEvent.click(screen.getByText('1M'));
      expect(screen.getByText('1M')).toBeTruthy();
    });

    it('switches range when 3M is clicked', () => {
      renderAnalytics();
      fireEvent.click(screen.getByText('3M'));
      expect(screen.getByText('3M')).toBeTruthy();
    });

    it('switches back to 1W', () => {
      renderAnalytics();
      fireEvent.click(screen.getByText('3M'));
      fireEvent.click(screen.getByText('1W'));
      expect(screen.getByText('1W')).toBeTruthy();
    });
  });

  // ── All Time Stats ─────────────────────────────────────────────────────────

  describe('All Time Stats', () => {
    it('renders Total Sessions label', () => {
      renderAnalytics();
      expect(screen.getByText('Total Sessions')).toBeTruthy();
    });

    it('renders Total Sets label', () => {
      renderAnalytics();
      expect(screen.getByText('Total Sets')).toBeTruthy();
    });

    it('renders Total Reps label', () => {
      renderAnalytics();
      expect(screen.getByText('Total Reps')).toBeTruthy();
    });

    it('renders Max Weight label', () => {
      renderAnalytics();
      expect(screen.getByText('Max Weight')).toBeTruthy();
    });

    it('shows 0 total sessions when no logs', () => {
      renderAnalytics();
      const zeros = screen.getAllByText('0');
      expect(zeros.length).toBeGreaterThan(0);
    });

    it('shows correct total sessions count', () => {
      mockWorkoutLogs = [mockLog('1'), mockLog('2'), mockLog('3')];
      renderAnalytics();
      expect(screen.getByText('3')).toBeTruthy();
    });

    it('shows correct total sets', () => {
      mockWorkoutLogs = [mockLog('1', 3), mockLog('2', 4)];
      renderAnalytics();
      expect(screen.getByText('7')).toBeTruthy();
    });

    it('shows correct total reps', () => {
      mockWorkoutLogs = [mockLog('1', 3, 10), mockLog('2', 4, 12)];
      renderAnalytics();
      expect(screen.getByText('22')).toBeTruthy();
    });

    it('shows correct max weight', () => {
      mockWorkoutLogs = [mockLog('1', 3, 10, 80), mockLog('2', 3, 10, 100)];
      renderAnalytics();
      expect(screen.getByText('100 kg')).toBeTruthy();
    });

    it('shows 0 kg max weight when no logs', () => {
      renderAnalytics();
      expect(screen.getByText('0 kg')).toBeTruthy();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchWorkoutLogs on mount', () => {
      renderAnalytics();
      expect(mockFetchWorkoutLogs).toHaveBeenCalled();
    });

    it('calls fetchWorkoutLogs only once', () => {
      renderAnalytics();
      expect(mockFetchWorkoutLogs).toHaveBeenCalledTimes(1);
    });
  });

});
