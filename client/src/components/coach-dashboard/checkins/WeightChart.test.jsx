// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import WeightChart from './WeightChart';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t }),
  };
});

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  weightData: null,
  weightTrend: null,
  fromCheckIns: false,
  isLoading: false,
  isDark: true,
  accent: '#C6F135',
};

const renderWeightChart = (props = {}) =>
  render(<WeightChart {...defaultProps} {...props} />);

const mockWeightData = () => ([
  { day: 'Mon', val: 80, active: false },
  { day: 'Tue', val: 79.5, active: false },
  { day: 'Wed', val: 79, active: true },
]);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('WeightChart', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderWeightChart()).not.toThrow();
    });

    it('renders the section title', () => {
      renderWeightChart();
      expect(screen.getByText('coach.checkins.weight_updates')).toBeTruthy();
    });

    it('shows the "last 7 days" subtitle when data is not from check-ins', () => {
      renderWeightChart({ fromCheckIns: false });
      expect(screen.getByText('coach.checkins.last_7_days')).toBeTruthy();
    });

    it('shows the "from check-in submissions" subtitle when data is from check-ins', () => {
      renderWeightChart({ fromCheckIns: true });
      expect(screen.getByText('From check-in submissions')).toBeTruthy();
    });
  });

  // ── Trend Chip ─────────────────────────────────────────────────────────────

  describe('Trend Chip', () => {
    it('does not render a trend chip when weightTrend is null', () => {
      renderWeightChart({ weightTrend: null });
      expect(screen.queryByText(/kg$/)).toBeNull();
    });

    it('renders the trend chip with a "+" prefix for a positive trend', () => {
      renderWeightChart({ weightTrend: '0.8' });
      expect(screen.getByText('+0.8 kg')).toBeTruthy();
    });

    it('renders the trend chip without a "+" prefix for a negative trend', () => {
      renderWeightChart({ weightTrend: '-0.5' });
      expect(screen.getByText('-0.5 kg')).toBeTruthy();
    });

    it('renders the trend chip without a "+" prefix for a zero trend', () => {
      renderWeightChart({ weightTrend: '0' });
      expect(screen.getByText('0 kg')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows a skeleton while loading', () => {
      renderWeightChart({ isLoading: true });
      expect(document.querySelector('.MuiSkeleton-root')).toBeTruthy();
    });

    it('does not render the chart bars while loading', () => {
      renderWeightChart({ isLoading: true, weightData: mockWeightData() });
      expect(screen.queryByText('Mon')).toBeNull();
    });
  });

  // ── No Data State ──────────────────────────────────────────────────────────

  describe('No Data State', () => {
    it('shows "No weight data available" when weightData is null', () => {
      renderWeightChart({ weightData: null });
      expect(screen.getByText('No weight data available')).toBeTruthy();
    });
  });

  // ── Chart Bars ─────────────────────────────────────────────────────────────

  describe('Chart Bars', () => {
    it('renders a day label for each data point', () => {
      renderWeightChart({ weightData: mockWeightData() });
      expect(screen.getByText('Mon')).toBeTruthy();
      expect(screen.getByText('Tue')).toBeTruthy();
      expect(screen.getByText('Wed')).toBeTruthy();
    });

    it('shows the weight value label only on the active bar', () => {
      renderWeightChart({ weightData: mockWeightData() });
      expect(screen.getByText('79 kg')).toBeTruthy();
      expect(screen.queryByText('80 kg')).toBeNull();
      expect(screen.queryByText('79.5 kg')).toBeNull();
    });

    it('renders no value label when no bar is active', () => {
      renderWeightChart({
        weightData: [
          { day: 'Mon', val: 80, active: false },
          { day: 'Tue', val: 79, active: false },
        ],
      });
      expect(screen.queryByText(/kg$/)).toBeNull();
    });
  });

});
