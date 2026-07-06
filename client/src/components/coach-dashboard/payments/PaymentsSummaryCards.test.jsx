// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import PaymentsSummaryCards from './PaymentsSummaryCards';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  cards: [],
  isLoading: false,
  isDark: true,
};

const renderCards = (props = {}) =>
  render(<PaymentsSummaryCards {...defaultProps} {...props} />);

const mockCard = (overrides = {}) => ({
  icon: <svg data-testid="card-icon" />,
  label: 'Total Revenue',
  value: '$4,200',
  color: '#22c55e',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PaymentsSummaryCards', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCards()).not.toThrow();
    });

    it('renders a card with its label and value', () => {
      renderCards({ cards: [mockCard({ label: 'Total Revenue', value: '$4,200' })] });
      expect(screen.getByText('Total Revenue')).toBeTruthy();
      expect(screen.getByText('$4,200')).toBeTruthy();
    });

    it('renders the card icon', () => {
      renderCards({ cards: [mockCard()] });
      expect(screen.getByTestId('card-icon')).toBeTruthy();
    });

    it('renders multiple cards', () => {
      renderCards({
        cards: [
          mockCard({ label: 'Total Revenue', value: '$4,200' }),
          mockCard({ label: 'Pending Payments', value: '$300' }),
        ],
      });
      expect(screen.getByText('Total Revenue')).toBeTruthy();
      expect(screen.getByText('$4,200')).toBeTruthy();
      expect(screen.getByText('Pending Payments')).toBeTruthy();
      expect(screen.getByText('$300')).toBeTruthy();
    });

    it('renders nothing when cards is empty and not loading', () => {
      const { container } = renderCards({ cards: [], isLoading: false });
      expect(container.querySelectorAll('.MuiSkeleton-root').length).toBe(0);
      expect(container.textContent).toBe('');
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons while loading', () => {
      renderCards({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders exactly 4 skeleton placeholders while loading', () => {
      renderCards({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBe(4);
    });

    it('does not render card content while loading', () => {
      renderCards({ isLoading: true, cards: [mockCard({ label: 'Total Revenue' })] });
      expect(screen.queryByText('Total Revenue')).toBeNull();
    });
  });

});
