// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import PaymentsFilterChips from './PaymentsFilterChips';

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  activeFilter: 'all',
  onFilterChange: vi.fn(),
  accent: '#C6F135',
  t,
};

const renderChips = (props = {}) =>
  render(<PaymentsFilterChips {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PaymentsFilterChips', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderChips()).not.toThrow();
    });

    it('renders all four filter chips', () => {
      renderChips();
      expect(screen.getByText('coach.payments.filter_all')).toBeTruthy();
      expect(screen.getByText('coach.payments.status_completed')).toBeTruthy();
      expect(screen.getByText('coach.payments.status_pending')).toBeTruthy();
      expect(screen.getByText('coach.payments.status_failed')).toBeTruthy();
    });

    it('does not render an icon on the "all" chip', () => {
      renderChips();
      const allChip = screen.getByText('coach.payments.filter_all').closest('.MuiChip-root');
      expect(allChip.querySelector('.MuiChip-icon')).toBeNull();
    });

    it('renders an icon on the completed chip', () => {
      renderChips();
      const chip = screen.getByText('coach.payments.status_completed').closest('.MuiChip-root');
      expect(chip.querySelector('svg[data-testid="CheckCircleOutlinedIcon"]')).toBeTruthy();
    });

    it('renders an icon on the pending chip', () => {
      renderChips();
      const chip = screen.getByText('coach.payments.status_pending').closest('.MuiChip-root');
      expect(chip.querySelector('svg[data-testid="HourglassEmptyIcon"]')).toBeTruthy();
    });

    it('renders an icon on the failed chip', () => {
      renderChips();
      const chip = screen.getByText('coach.payments.status_failed').closest('.MuiChip-root');
      expect(chip.querySelector('svg[data-testid="CancelOutlinedIcon"]')).toBeTruthy();
    });
  });

  // ── Interaction ────────────────────────────────────────────────────────────

  describe('Interaction', () => {
    it('calls onFilterChange with "all" when the all chip is clicked', () => {
      const onFilterChange = vi.fn();
      renderChips({ onFilterChange, activeFilter: 'completed' });
      fireEvent.click(screen.getByText('coach.payments.filter_all'));
      expect(onFilterChange).toHaveBeenCalledWith('all');
    });

    it('calls onFilterChange with "completed" when the completed chip is clicked', () => {
      const onFilterChange = vi.fn();
      renderChips({ onFilterChange });
      fireEvent.click(screen.getByText('coach.payments.status_completed'));
      expect(onFilterChange).toHaveBeenCalledWith('completed');
    });

    it('calls onFilterChange with "pending" when the pending chip is clicked', () => {
      const onFilterChange = vi.fn();
      renderChips({ onFilterChange });
      fireEvent.click(screen.getByText('coach.payments.status_pending'));
      expect(onFilterChange).toHaveBeenCalledWith('pending');
    });

    it('calls onFilterChange with "failed" when the failed chip is clicked', () => {
      const onFilterChange = vi.fn();
      renderChips({ onFilterChange });
      fireEvent.click(screen.getByText('coach.payments.status_failed'));
      expect(onFilterChange).toHaveBeenCalledWith('failed');
    });
  });

});
