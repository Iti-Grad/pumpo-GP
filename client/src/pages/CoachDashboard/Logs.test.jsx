// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Logs from './Logs';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

vi.mock('../../components/coach-dashboard/logs/ClientPanel', () => ({
  default: ({ clients, selectedClient, onSelect, onSearch }) => (
    <div data-testid="client-panel">
      {clients.map((c) => (
        <button key={c._id} data-testid={`client-btn-${c._id}`} onClick={() => onSelect(c)}>
          {c.username}
        </button>
      ))}
      <input data-testid="client-search" onChange={(e) => onSearch(e.target.value)} />
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/logs/LogsHeader', () => ({
  default: ({ tab, onTabChange, onStatusChange }) => (
    <div data-testid="logs-header">
      <button data-testid="tab-workout" onClick={() => onTabChange('workout')}>Workout</button>
      <button data-testid="tab-nutrition" onClick={() => onTabChange('nutrition')}>Nutrition</button>
      <button data-testid="status-reviewed" onClick={() => onStatusChange('reviewed')}>Reviewed</button>
      <span data-testid="current-tab">{tab}</span>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/logs/WorkoutCard', () => ({
  default: ({ log, onMarkReviewed }) => (
    <div data-testid={`workout-card-${log._id}`}>
      <span>{log.summary || 'Workout'}</span>
      <button onClick={() => onMarkReviewed(log._id, 'reviewed')}>Mark Reviewed</button>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/logs/NutritionCard', () => ({
  default: ({ log }) => (
    <div data-testid={`nutrition-card-${log._id}`}>
      <span>{log.summary || 'Nutrition'}</span>
    </div>
  ),
}));

// ── Logs Store ──
const mockFetchLogs = vi.fn();
const mockUpdateLogStatus = vi.fn();
let mockLogs = [];
let mockTotal = 0;
let mockIsLoading = false;

vi.mock('../../store/coach/logs/logsStore', () => ({
  default: () => ({
    logs: mockLogs,
    total: mockTotal,
    isLoading: mockIsLoading,
    fetchLogs: mockFetchLogs,
    updateLogStatus: mockUpdateLogStatus,
  }),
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

const renderLogs = (state = {}) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/coach/dashboard/logs', state }]}>
      <Routes>
        <Route path="/coach/dashboard/logs" element={<Logs />} />
      </Routes>
    </MemoryRouter>
  );

const mockClient = (id = '1', name = 'Ahmed') => ({
  _id: id, username: name, email: `${name}@example.com`,
});

const mockLog = (id = '1') => ({
  _id: id, summary: `Log ${id}`,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Logs Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockLogs = [];
    mockTotal = 0;
    mockIsLoading = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderLogs()).not.toThrow();
    });

    it('renders client panel', () => {
      renderLogs();
      expect(screen.getByTestId('client-panel')).toBeTruthy();
    });

    it('renders logs header', () => {
      renderLogs();
      expect(screen.getByTestId('logs-header')).toBeTruthy();
    });

    it('shows select client message when no client selected', () => {
      renderLogs();
      expect(screen.getByText('coach.logs.select_client')).toBeTruthy();
    });
  });

  // ── No Logs State ──────────────────────────────────────────────────────────

  describe('No Logs State', () => {
    it('shows empty state when client is selected but no logs', () => {
      mockClients = [mockClient()];
      mockLogs = [];
      renderLogs();
      expect(screen.getByText('coach.logs.empty')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons when loading', () => {
      mockClients = [mockClient()];
      mockIsLoading = true;
      renderLogs();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  // ── Workout Logs ───────────────────────────────────────────────────────────

  describe('Workout Logs', () => {
    it('renders workout cards when logs exist', () => {
      mockClients = [mockClient()];
      mockLogs = [mockLog('1'), mockLog('2')];
      renderLogs();
      expect(screen.getByTestId('workout-card-1')).toBeTruthy();
      expect(screen.getByTestId('workout-card-2')).toBeTruthy();
    });

    it('calls updateLogStatus when mark reviewed is clicked', () => {
      mockClients = [mockClient()];
      mockLogs = [mockLog('1')];
      renderLogs();
      fireEvent.click(screen.getByText('Mark Reviewed'));
      expect(mockUpdateLogStatus).toHaveBeenCalledWith('workout', '1', 'reviewed');
    });
  });

  // ── Nutrition Logs ─────────────────────────────────────────────────────────

  describe('Nutrition Logs', () => {
    it('renders nutrition cards when tab is nutrition', () => {
      mockClients = [mockClient()];
      mockLogs = [mockLog('1')];
      renderLogs();
      fireEvent.click(screen.getByTestId('tab-nutrition'));
      expect(screen.getByTestId('nutrition-card-1')).toBeTruthy();
    });
  });

  // ── Tab Navigation ─────────────────────────────────────────────────────────

  describe('Tab Navigation', () => {
    it('starts with workout tab by default', () => {
      renderLogs();
      expect(screen.getByTestId('current-tab').textContent).toBe('workout');
    });

    it('switches to nutrition tab when clicked', () => {
      renderLogs();
      fireEvent.click(screen.getByTestId('tab-nutrition'));
      expect(screen.getByTestId('current-tab').textContent).toBe('nutrition');
    });

    it('switches back to workout tab', () => {
      renderLogs();
      fireEvent.click(screen.getByTestId('tab-nutrition'));
      fireEvent.click(screen.getByTestId('tab-workout'));
      expect(screen.getByTestId('current-tab').textContent).toBe('workout');
    });

    it('starts with nutrition tab when navState has tab=nutrition', () => {
      renderLogs({ tab: 'nutrition' });
      expect(screen.getByTestId('current-tab').textContent).toBe('nutrition');
    });
  });

  // ── Client Selection ───────────────────────────────────────────────────────

  describe('Client Selection', () => {
    it('renders client buttons in panel', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderLogs();
      expect(screen.getByTestId('client-btn-1')).toBeTruthy();
      expect(screen.getByTestId('client-btn-2')).toBeTruthy();
    });

    it('fetches logs when a client is selected', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderLogs();
      fireEvent.click(screen.getByTestId('client-btn-2'));
      expect(mockFetchLogs).toHaveBeenCalledWith(
        expect.objectContaining({ clientId: '2' })
      );
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount when clients list is empty', () => {
      renderLogs();
      expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 100 });
    });

    it('does not call fetchClients when clients already loaded', () => {
      mockClients = [mockClient()];
      renderLogs();
      expect(mockFetchClients).not.toHaveBeenCalled();
    });

    it('calls fetchLogs with correct params when client is selected', () => {
      mockClients = [mockClient('1')];
      renderLogs();
      expect(mockFetchLogs).toHaveBeenCalledWith(
        expect.objectContaining({ clientId: '1', type: 'workout', page: 1 })
      );
    });

    it('calls fetchLogs with status filter when status changes', () => {
      mockClients = [mockClient('1')];
      renderLogs();
      fireEvent.click(screen.getByTestId('status-reviewed'));
      expect(mockFetchLogs).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'reviewed' })
      );
    });
  });

});
