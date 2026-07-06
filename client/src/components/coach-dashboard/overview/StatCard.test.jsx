// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import StatCard from './StatCard';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({ isRTL: false }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  title: 'Total Clients',
  value: '24',
  trend: null,
  progress: null,
  color: null,
  icon: null,
};

const renderCard = (props = {}) =>
  render(<StatCard {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StatCard', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCard()).not.toThrow();
    });

    it('renders the title', () => {
      renderCard({ title: 'Total Clients' });
      expect(screen.getByText('Total Clients')).toBeTruthy();
    });

    it('renders the value', () => {
      renderCard({ value: '24' });
      expect(screen.getByText('24')).toBeTruthy();
    });

    it('renders an icon when provided', () => {
      renderCard({ icon: <svg data-testid="custom-icon" /> });
      expect(screen.getByTestId('custom-icon')).toBeTruthy();
    });

    it('does not render an icon box when no icon is provided', () => {
      renderCard({ icon: null });
      expect(screen.queryByTestId('custom-icon')).toBeNull();
    });
  });

  // ── Trend Badge ────────────────────────────────────────────────────────────

  describe('Trend Badge', () => {
    it('does not render a trend badge when trend is null', () => {
      renderCard({ trend: null });
      expect(screen.queryByText(/^[+-]/)).toBeNull();
    });

    it('does not render a trend badge when trend is "—"', () => {
      renderCard({ trend: '—' });
      expect(screen.queryByText('—')).toBeNull();
    });

    it('renders the trend text when a valid trend is provided', () => {
      renderCard({ trend: '+12%' });
      expect(screen.getByText('+12%')).toBeTruthy();
    });

    it('shows an upward trend icon for a positive trend', () => {
      renderCard({ trend: '+12%' });
      expect(document.querySelector('svg[data-testid="TrendingUpIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="TrendingDownIcon"]')).toBeNull();
    });

    it('shows a downward trend icon for a negative trend', () => {
      renderCard({ trend: '-8%' });
      expect(document.querySelector('svg[data-testid="TrendingDownIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="TrendingUpIcon"]')).toBeNull();
    });

    it('shows no trend direction icon for a neutral trend value', () => {
      renderCard({ trend: 'Stable' });
      expect(screen.getByText('Stable')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="TrendingUpIcon"]')).toBeNull();
      expect(document.querySelector('svg[data-testid="TrendingDownIcon"]')).toBeNull();
    });
  });

});
