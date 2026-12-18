// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Reports from './Reports';

// ─── Mocks ────────────────────────────────────────────────────────────────────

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

// ── Overview Selectors ──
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

const renderReports = () =>
  render(
    <MemoryRouter>
      <Reports />
    </MemoryRouter>
  );

const mockClient = (id, name, restricted = false, lastCheckIn = null) => ({
  _id: id, username: name, email: `${name}@example.com`,
  isRestricted: restricted, lastCheckIn,
  profile: { fullName: name },
});

const mockActivity = (type, userName, content) => ({
  type, userName, content,
  timestamp: new Date().toISOString(),
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Reports Page', () => {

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
      expect(() => renderReports()).not.toThrow();
    });

    it('renders dashboard label', () => {
      renderReports();
      expect(screen.getByText('coach.dashboard')).toBeTruthy();
    });

    it('renders reports title', () => {
      renderReports();
      expect(screen.getAllByText('coach.overview.generate_report').length).toBeGreaterThan(0);
    });

    it('renders current date', () => {
      renderReports();
      expect(screen.getByText(/Thursday, July/i)).toBeTruthy();
    });

    it('renders print button', () => {
      renderReports();
      expect(screen.getAllByText('coach.overview.generate_report')[0]).toBeTruthy();
    });

    it('renders activity feed section', () => {
      renderReports();
      expect(screen.getByText('coach.overview.activity_feed')).toBeTruthy();
    });

    it('renders client roster section', () => {
      renderReports();
      expect(screen.getByText('coach.clients.management')).toBeTruthy();
    });

    it('renders footer with year', () => {
      renderReports();
      const els = screen.getAllByText(/2026/);
      expect(els.length).toBeGreaterThan(0);
    });
  });

  // ── Summary Cards ──────────────────────────────────────────────────────────

  describe('Summary Cards', () => {
    it('renders 4 summary cards when data loaded', () => {
      mockSummary = { totalCustomers: 10, newCustomersLast7Days: 2, pendingLogs: 3, activePlansCount: 5 };
      renderReports();
      expect(screen.getByText('coach.overview.active_clients')).toBeTruthy();
      expect(screen.getByText('New This Week')).toBeTruthy();
      expect(screen.getByText('coach.overview.pending_checkins')).toBeTruthy();
      expect(screen.getByText('Active Plans')).toBeTruthy();
    });

    it('shows skeleton loaders when loading summary', () => {
      mockIsLoadingSummary = true;
      renderReports();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('shows correct total customers value', () => {
      mockSummary = { totalCustomers: 25, newCustomersLast7Days: 0, pendingLogs: 0, activePlansCount: 0 };
      renderReports();
      expect(screen.getByText('25')).toBeTruthy();
    });

    it('shows — when summary is null', () => {
      mockSummary = null;
      renderReports();
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });

  // ── Activity Feed ──────────────────────────────────────────────────────────

  describe('Activity Feed', () => {
    it('shows no recent activity message when empty', () => {
      renderReports();
      expect(screen.getByText('No recent activity')).toBeTruthy();
    });

    it('shows loading skeletons when loading activity', () => {
      mockIsLoadingActivity = true;
      renderReports();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders activity items when activities exist', () => {
      mockRecentActivity = [mockActivity('workout', 'Ahmed', 'Logged a workout')];
      renderReports();
      expect(screen.getByText('Ahmed')).toBeTruthy();
    });

    it('renders activity content', () => {
      mockRecentActivity = [mockActivity('workout', 'Ahmed', 'Logged a workout')];
      renderReports();
      expect(screen.getByText('Logged a workout')).toBeTruthy();
    });

    it('renders workout type chip', () => {
      mockRecentActivity = [mockActivity('workout', 'Ahmed', 'Logged workout')];
      renderReports();
      expect(screen.getByText('Workout')).toBeTruthy();
    });

    it('renders nutrition type chip', () => {
      mockRecentActivity = [mockActivity('nutrition', 'Sara', 'Updated nutrition')];
      renderReports();
      expect(screen.getByText('Nutrition')).toBeTruthy();
    });

    it('renders payment type chip', () => {
      mockRecentActivity = [mockActivity('payment', 'Omar', 'Payment received')];
      renderReports();
      expect(screen.getByText('Payment')).toBeTruthy();
    });

    it('renders multiple activities', () => {
      mockRecentActivity = [
        mockActivity('workout', 'Ahmed', 'Logged workout'),
        mockActivity('nutrition', 'Sara', 'Updated nutrition'),
      ];
      renderReports();
      expect(screen.getByText('Ahmed')).toBeTruthy();
      expect(screen.getByText('Sara')).toBeTruthy();
    });
  });

  // ── Client Roster Table ────────────────────────────────────────────────────

  describe('Client Roster Table', () => {
    it('renders table headers', () => {
      renderReports();
      expect(screen.getByText('coach.clients.client_name')).toBeTruthy();
      expect(screen.getByText('coach.clients.status')).toBeTruthy();
      expect(screen.getByText('coach.clients.last_checkin')).toBeTruthy();
    });

    it('shows loading text when no clients', () => {
      renderReports();
      expect(screen.getByText('coach.clients.management…')).toBeTruthy();
    });

    it('renders client names in table', () => {
      mockClients = [mockClient('1', 'Ahmed Mohamed')];
      renderReports();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
    });

    it('renders active status chip for non-restricted client', () => {
      mockClients = [mockClient('1', 'Ahmed', false)];
      renderReports();
      expect(screen.getByText('coach.clients.status_active')).toBeTruthy();
    });

    it('renders inactive status chip for restricted client', () => {
      mockClients = [mockClient('1', 'Ahmed', true)];
      renderReports();
      expect(screen.getByText('coach.clients.status_inactive')).toBeTruthy();
    });

    it('renders multiple clients', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderReports();
      expect(screen.getByText('Ahmed')).toBeTruthy();
      expect(screen.getByText('Sara')).toBeTruthy();
    });

    it('shows — for last checkin when no date', () => {
      mockClients = [mockClient('1', 'Ahmed', false, null)];
      renderReports();
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });

  // ── Print Button ───────────────────────────────────────────────────────────

  describe('Print Button', () => {
    it('calls window.print when print button is clicked', () => {
      const mockPrint = vi.fn();
      window.print = mockPrint;
      renderReports();
      const printBtns = screen.getAllByText('coach.overview.generate_report');
      const printBtn = printBtns.find(el => el.closest('button'));
      fireEvent.click(printBtn.closest('button'));
      expect(mockPrint).toHaveBeenCalled();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchDashboardSummary on mount', () => {
      renderReports();
      expect(mockFetchDashboardSummary).toHaveBeenCalled();
    });

    it('calls fetchRecentActivity on mount', () => {
      renderReports();
      expect(mockFetchRecentActivity).toHaveBeenCalled();
    });

    it('calls fetchClients on mount', () => {
      renderReports();
      expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 50 });
    });
  });

});
