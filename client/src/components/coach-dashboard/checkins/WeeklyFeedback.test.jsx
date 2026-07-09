// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import WeeklyFeedback from './WeeklyFeedback';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  FONT: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

vi.mock('../../ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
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
  feedbackItems: [],
  latestCheckIn: null,
  latestScore: null,
  clientLogs: [],
  isLoading: false,
  isLoadingCheckIns: false,
  isDark: true,
  accent: '#C6F135',
};

const renderWeeklyFeedback = (props = {}) =>
  render(<WeeklyFeedback {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('WeeklyFeedback', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderWeeklyFeedback()).not.toThrow();
    });

    it('renders the section label', () => {
      renderWeeklyFeedback();
      expect(screen.getByText('coach.checkins.weekly_feedback')).toBeTruthy();
    });

    it('renders the notes section label', () => {
      renderWeeklyFeedback();
      expect(screen.getByText('coach.checkins.notes')).toBeTruthy();
    });
  });

  // ── Date Label ─────────────────────────────────────────────────────────────

  describe('Date Label', () => {
    it('shows "—" when there is no score or check-in date', () => {
      renderWeeklyFeedback({ latestScore: null, latestCheckIn: null });
      expect(screen.getByText('—')).toBeTruthy();
    });

    it('prefers latestScore.weekStartDate when available', () => {
      renderWeeklyFeedback({
        latestScore: { weekStartDate: '2026-03-10' },
        latestCheckIn: { createdAt: '2026-01-01' },
      });
      expect(screen.getByText('Mar 10')).toBeTruthy();
    });

    it('falls back to latestCheckIn.createdAt when there is no score date', () => {
      renderWeeklyFeedback({
        latestScore: null,
        latestCheckIn: { createdAt: '2026-05-20' },
      });
      expect(screen.getByText('May 20')).toBeTruthy();
    });
  });

  // ── Adherence Bars ─────────────────────────────────────────────────────────

  describe('Adherence Bars', () => {
    it('shows skeletons while loading', () => {
      renderWeeklyFeedback({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('does not render feedback item labels while loading', () => {
      renderWeeklyFeedback({
        isLoading: true,
        feedbackItems: [{ label: 'Workout Adherence', value: '80%', percent: 80 }],
      });
      expect(screen.queryByText('Workout Adherence')).toBeNull();
    });

    it('renders feedback item labels and values when not loading', () => {
      renderWeeklyFeedback({
        isLoading: false,
        feedbackItems: [
          { label: 'Workout Adherence', value: '80%', percent: 80 },
          { label: 'Nutrition Adherence', value: '65%', percent: 65 },
        ],
      });
      expect(screen.getByText('Workout Adherence')).toBeTruthy();
      expect(screen.getByText('80%')).toBeTruthy();
      expect(screen.getByText('Nutrition Adherence')).toBeTruthy();
      expect(screen.getByText('65%')).toBeTruthy();
    });

    it('sets the progress bar value from item.percent', () => {
      renderWeeklyFeedback({
        isLoading: false,
        feedbackItems: [{ label: 'Workout Adherence', value: '80%', percent: 80 }],
      });
      const bar = document.querySelector('.MuiLinearProgress-root');
      expect(bar.getAttribute('aria-valuenow')).toBe('80');
    });
  });

  // ── Mood & Energy Chips ────────────────────────────────────────────────────

  describe('Mood & Energy Chips', () => {
    it('does not render chips when there is no check-in', () => {
      renderWeeklyFeedback({ latestCheckIn: null });
      expect(screen.queryByText(/Mood:/)).toBeNull();
      expect(screen.queryByText(/Energy:/)).toBeNull();
    });

    it('renders a mood chip when mood is present', () => {
      renderWeeklyFeedback({ latestCheckIn: { mood: 'Great' } });
      expect(screen.getByText('Mood: Great')).toBeTruthy();
    });

    it('renders an energy chip when energyLevel is present', () => {
      renderWeeklyFeedback({ latestCheckIn: { energyLevel: 7 } });
      expect(screen.getByText('Energy: 7/10')).toBeTruthy();
    });

    it('renders an energy chip even when energyLevel is 0', () => {
      renderWeeklyFeedback({ latestCheckIn: { energyLevel: 0 } });
      expect(screen.getByText('Energy: 0/10')).toBeTruthy();
    });

    it('does not render a mood chip when mood is missing but energy is present', () => {
      renderWeeklyFeedback({ latestCheckIn: { energyLevel: 5 } });
      expect(screen.queryByText(/Mood:/)).toBeNull();
      expect(screen.getByText('Energy: 5/10')).toBeTruthy();
    });
  });

  // ── Notes ──────────────────────────────────────────────────────────────────

  describe('Notes', () => {
    it('shows a skeleton while loading check-ins', () => {
      renderWeeklyFeedback({ isLoadingCheckIns: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('shows the default message when there are no notes', () => {
      renderWeeklyFeedback({ latestCheckIn: null, clientLogs: [] });
      expect(screen.getByText('No notes submitted for this period.')).toBeTruthy();
    });

    it('prefers latestCheckIn.notes when available', () => {
      renderWeeklyFeedback({
        latestCheckIn: { notes: 'Feeling strong this week' },
        clientLogs: [{ overallNotes: 'Old workout note' }],
      });
      expect(screen.getByText('Feeling strong this week')).toBeTruthy();
    });

    it('falls back to clientLogs[0].overallNotes when check-in has no notes', () => {
      renderWeeklyFeedback({
        latestCheckIn: null,
        clientLogs: [{ overallNotes: 'Fallback workout note' }],
      });
      expect(screen.getByText('Fallback workout note')).toBeTruthy();
    });
  });

});
