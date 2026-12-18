// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import LogsHeader from './LogsHeader';

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  selectedClient: null,
  total: 0,
  tab: 'workout',
  onTabChange: vi.fn(),
  statusFilter: 'all',
  onStatusChange: vi.fn(),
  accent: '#C6F135',
  isRTL: false,
  t,
};

const renderHeader = (props = {}) =>
  render(<LogsHeader {...defaultProps} {...props} />);

const mockClient = (overrides = {}) => ({
  username: 'clientuser',
  email: 'client@example.com',
  profile: { fullName: 'Alice Smith' },
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LogsHeader', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderHeader()).not.toThrow();
    });

    it('shows "—" when there is no selected client', () => {
      renderHeader({ selectedClient: null });
      // "—" appears both as the name and as the avatar initials
      expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    });

    it('renders the selected client name', () => {
      renderHeader({ selectedClient: mockClient({ profile: { fullName: 'Alice Smith' } }) });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
    });

    it('falls back to username when fullName is missing', () => {
      renderHeader({ selectedClient: mockClient({ profile: {}, username: 'aliceuser' }) });
      expect(screen.getByText('aliceuser')).toBeTruthy();
    });

    it('renders the client initials in the avatar', () => {
      renderHeader({ selectedClient: mockClient({ profile: { fullName: 'Alice Smith' } }) });
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('renders the workout and nutrition tabs', () => {
      renderHeader();
      expect(screen.getByText('coach.logs.tab_workouts')).toBeTruthy();
      expect(screen.getByText('coach.logs.tab_nutrition')).toBeTruthy();
    });
  });

  // ── Total Count Label ──────────────────────────────────────────────────────

  describe('Total Count Label', () => {
    it('shows the workouts label when tab is "workout"', () => {
      renderHeader({ tab: 'workout', total: 5 });
      expect(
        screen.getByText('5 coach.logs.tab_workouts coach.logs.logs_found')
      ).toBeTruthy();
    });

    it('shows the nutrition label when tab is "nutrition"', () => {
      renderHeader({ tab: 'nutrition', total: 3 });
      expect(
        screen.getByText('3 coach.logs.tab_nutrition coach.logs.logs_found')
      ).toBeTruthy();
    });

    it('shows 0 when total is not provided', () => {
      renderHeader({ tab: 'workout', total: 0 });
      expect(
        screen.getByText('0 coach.logs.tab_workouts coach.logs.logs_found')
      ).toBeTruthy();
    });
  });

  // ── Status Filter Chips ────────────────────────────────────────────────────

  describe('Status Filter Chips', () => {
    it('renders all three status filter chips', () => {
      renderHeader();
      expect(screen.getByText('coach.logs.status_all')).toBeTruthy();
      expect(screen.getByText('coach.logs.status_pending')).toBeTruthy();
      expect(screen.getByText('coach.logs.status_reviewed')).toBeTruthy();
    });

    it('calls onStatusChange with "pending" when the pending chip is clicked', () => {
      const onStatusChange = vi.fn();
      renderHeader({ onStatusChange });
      fireEvent.click(screen.getByText('coach.logs.status_pending'));
      expect(onStatusChange).toHaveBeenCalledWith('pending');
    });

    it('calls onStatusChange with "reviewed" when the reviewed chip is clicked', () => {
      const onStatusChange = vi.fn();
      renderHeader({ onStatusChange });
      fireEvent.click(screen.getByText('coach.logs.status_reviewed'));
      expect(onStatusChange).toHaveBeenCalledWith('reviewed');
    });

    it('calls onStatusChange with "all" when the all chip is clicked', () => {
      const onStatusChange = vi.fn();
      renderHeader({ onStatusChange, statusFilter: 'pending' });
      fireEvent.click(screen.getByText('coach.logs.status_all'));
      expect(onStatusChange).toHaveBeenCalledWith('all');
    });
  });

  // ── Tabs ───────────────────────────────────────────────────────────────────

  describe('Tabs', () => {
    it('calls onTabChange with "nutrition" when the nutrition tab is clicked', () => {
      const onTabChange = vi.fn();
      renderHeader({ tab: 'workout', onTabChange });
      fireEvent.click(screen.getByText('coach.logs.tab_nutrition'));
      expect(onTabChange).toHaveBeenCalledWith('nutrition');
    });

    it('calls onTabChange with "workout" when the workout tab is clicked', () => {
      const onTabChange = vi.fn();
      renderHeader({ tab: 'nutrition', onTabChange });
      fireEvent.click(screen.getByText('coach.logs.tab_workouts'));
      expect(onTabChange).toHaveBeenCalledWith('workout');
    });

    it('marks the workout tab as selected when tab is "workout"', () => {
      renderHeader({ tab: 'workout' });
      const workoutTab = screen.getByText('coach.logs.tab_workouts').closest('[role="tab"]');
      expect(workoutTab.getAttribute('aria-selected')).toBe('true');
    });

    it('marks the nutrition tab as selected when tab is "nutrition"', () => {
      renderHeader({ tab: 'nutrition' });
      const nutritionTab = screen.getByText('coach.logs.tab_nutrition').closest('[role="tab"]');
      expect(nutritionTab.getAttribute('aria-selected')).toBe('true');
    });
  });

});
