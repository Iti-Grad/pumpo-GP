// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Overview from './Overview';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
  FONT: 'Inter',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('../../components/coach-dashboard/overview/StatCard', () => ({
  default: ({ title, value }) => (
    <div data-testid="stat-card">
      <span>{title}</span>
      <span>{value}</span>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/overview/ActivityList', () => ({
  default: ({ activities }) => (
    <div data-testid="activity-list">
      {activities.map((a, i) => <div key={i} data-testid={`activity-${i}`}>{a.name}</div>)}
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/overview/QuickActions', () => ({
  default: ({ actions }) => (
    <div data-testid="quick-actions">
      {actions.map((a, i) => (
        <button key={i} data-testid={`action-${i}`} onClick={a.onClick}>{a.label}</button>
      ))}
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/DashboardSection', () => ({
  default: ({ title, children }) => (
    <div data-testid="dashboard-section">
      <span>{title}</span>
      {children}
    </div>
  ),
}));

// ── Overview Store Selectors ──
const mockFetchDashboardSummary = vi.fn();
const mockFetchRecentActivity = vi.fn();
let mockSummary = null;
let mockRecentActivity = [];
let mockIsLoadingSummary = false;
let mockIsLoadingActivity = false;

vi.mock('../../store/coach/overview/overviewSelectors', () => ({
  useDashboardSummary: () => mockSummary,
  useRecentActivity: () => mockRecentActivity,
  useIsLoadingSummary: () => mockIsLoadingSummary,
  useIsLoadingActivity: () => mockIsLoadingActivity,
  useFetchDashboardSummary: () => mockFetchDashboardSummary,
  useFetchRecentActivity: () => mockFetchRecentActivity,
}));

// ── Clients Store ──
const mockFetchClients = vi.fn();
let mockClients = [];

vi.mock('../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector({
    clients: mockClients,
    fetchClients: mockFetchClients,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderOverview = () =>
  render(
    <MemoryRouter>
      <Overview />
    </MemoryRouter>
  );

const mockClient = (id, name, restricted = false) => ({
  _id: id, username: name, email: `${name}@example.com`,
  isRestricted: restricted,
  profile: { fullName: name },
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Overview Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockSummary = null;
    mockRecentActivity = [];
    mockClients = [];
    mockIsLoadingSummary = false;
    mockIsLoadingActivity = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderOverview()).not.toThrow();
    });

    it('renders Coach Dashboard label', () => {
      renderOverview();
      expect(screen.getByText('Coach Dashboard')).toBeTruthy();
    });

    it('renders overview title', () => {
      renderOverview();
      expect(screen.getByText('sidebar.overview')).toBeTruthy();
    });

    it('renders Live indicator', () => {
      renderOverview();
      expect(screen.getByText('Live')).toBeTruthy();
    });

    it('renders quick actions section', () => {
      renderOverview();
      expect(screen.getByTestId('quick-actions')).toBeTruthy();
    });

    it('renders activity feed section', () => {
      renderOverview();
      expect(screen.getByTestId('dashboard-section')).toBeTruthy();
    });

    it('renders top performers label', () => {
      renderOverview();
      expect(screen.getByText('coach.overview.top_performers')).toBeTruthy();
    });

    it('renders quick actions label', () => {
      renderOverview();
      expect(screen.getByText('coach.overview.quick_actions')).toBeTruthy();
    });
  });

  // ── Stat Cards ─────────────────────────────────────────────────────────────

  describe('Stat Cards', () => {
    it('renders 3 stat cards when data is loaded', () => {
      mockSummary = { totalCustomers: 10, pendingLogs: 3, newCustomersLast7Days: 2 };
      renderOverview();
      expect(screen.getAllByTestId('stat-card').length).toBe(3);
    });

    it('shows skeleton loaders when loading summary', () => {
      mockIsLoadingSummary = true;
      renderOverview();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders active clients stat', () => {
      mockSummary = { totalCustomers: 15, pendingLogs: 0, newCustomersLast7Days: 0 };
      renderOverview();
      expect(screen.getByText('coach.overview.active_clients')).toBeTruthy();
    });

    it('renders pending checkins stat', () => {
      mockSummary = { totalCustomers: 0, pendingLogs: 5, newCustomersLast7Days: 0 };
      renderOverview();
      expect(screen.getByText('coach.overview.pending_checkins')).toBeTruthy();
    });

    it('shows correct total customers value', () => {
      mockSummary = { totalCustomers: 42, pendingLogs: 0, newCustomersLast7Days: 0 };
      renderOverview();
      expect(screen.getByText('42')).toBeTruthy();
    });
  });

  // ── Activity Feed ──────────────────────────────────────────────────────────

  describe('Activity Feed', () => {
    it('shows no recent activity message when empty', () => {
      renderOverview();
      expect(screen.getByText('No recent activity')).toBeTruthy();
    });

    it('renders activity list when activities exist', () => {
      mockRecentActivity = [
        { userName: 'Ahmed', content: 'Logged workout', type: 'workout', timestamp: new Date().toISOString() },
      ];
      renderOverview();
      expect(screen.getByTestId('activity-list')).toBeTruthy();
    });

    it('renders activity items correctly', () => {
      mockRecentActivity = [
        { userName: 'Ahmed', content: 'Logged workout', type: 'workout', timestamp: new Date().toISOString() },
        { userName: 'Sara', content: 'Updated nutrition', type: 'nutrition', timestamp: new Date().toISOString() },
      ];
      renderOverview();
      expect(screen.getByText('Ahmed')).toBeTruthy();
      expect(screen.getByText('Sara')).toBeTruthy();
    });

    it('shows skeleton loaders when loading activity', () => {
      mockIsLoadingActivity = true;
      renderOverview();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  // ── Top Performers ─────────────────────────────────────────────────────────

  describe('Top Performers', () => {
    it('shows no clients yet message when no clients', () => {
      renderOverview();
      expect(screen.getByText('No clients yet')).toBeTruthy();
    });

    it('renders top 3 clients as performers', () => {
      mockClients = [
        mockClient('1', 'Ahmed Mohamed'),
        mockClient('2', 'Sara Ali'),
        mockClient('3', 'Omar Hassan'),
      ];
      renderOverview();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
      expect(screen.getByText('Sara Ali')).toBeTruthy();
      expect(screen.getByText('Omar Hassan')).toBeTruthy();
    });

    it('shows Active for non-restricted clients', () => {
      mockClients = [mockClient('1', 'Ahmed', false)];
      renderOverview();
      expect(screen.getByText('Active')).toBeTruthy();
    });

    it('shows Inactive for restricted clients', () => {
      mockClients = [mockClient('1', 'Ahmed', true)];
      renderOverview();
      expect(screen.getByText('Inactive')).toBeTruthy();
    });

    it('shows max 3 clients even if more exist', () => {
      mockClients = [1, 2, 3, 4, 5].map((i) => mockClient(`${i}`, `Client ${i}`));
      renderOverview();
      expect(screen.getByText('Client 1')).toBeTruthy();
      expect(screen.queryByText('Client 4')).toBeNull();
    });
  });

  // ── Quick Actions ──────────────────────────────────────────────────────────

  describe('Quick Actions', () => {
    it('renders 3 quick action buttons', () => {
      renderOverview();
      expect(screen.getAllByTestId(/^action-\d+$/).length).toBe(3);
    });

    it('navigates to workouts when schedule workout is clicked', () => {
      renderOverview();
      fireEvent.click(screen.getByTestId('action-0'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/workouts');
    });

    it('navigates to nutrition when schedule nutrition is clicked', () => {
      renderOverview();
      fireEvent.click(screen.getByTestId('action-1'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/nutrition');
    });

    it('navigates to reports when generate report is clicked', () => {
      renderOverview();
      fireEvent.click(screen.getByTestId('action-2'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/reports');
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchDashboardSummary on mount', () => {
      renderOverview();
      expect(mockFetchDashboardSummary).toHaveBeenCalled();
    });

    it('calls fetchRecentActivity on mount', () => {
      renderOverview();
      expect(mockFetchRecentActivity).toHaveBeenCalled();
    });

    it('calls fetchClients on mount', () => {
      renderOverview();
      expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 10 });
    });
  });

});
