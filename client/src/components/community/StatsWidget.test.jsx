// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import StatsWidget from './StatsWidget';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWidget = () => render(<StatsWidget />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StatsWidget', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderWidget()).not.toThrow();
    });

    it('renders the widget title', () => {
      renderWidget();
      expect(screen.getByText('community.stats_widget.title')).toBeTruthy();
    });

    it('renders the "Live" indicator', () => {
      renderWidget();
      expect(screen.getByText('Live')).toBeTruthy();
    });

    it('renders the challenges section title', () => {
      renderWidget();
      expect(screen.getByText('community.stats_widget.challenges_title')).toBeTruthy();
    });

    it('renders the "view all" link text', () => {
      renderWidget();
      expect(screen.getByText('community.stats_widget.view_all')).toBeTruthy();
    });
  });

  // ── Global Pulse Stats ─────────────────────────────────────────────────────

  describe('Global Pulse Stats', () => {
    it('renders all three stat labels', () => {
      renderWidget();
      expect(screen.getByText('community.stats_widget.stats.global_pulse')).toBeTruthy();
      expect(screen.getByText('community.stats_widget.stats.active_entries')).toBeTruthy();
      expect(screen.getByText('community.stats_widget.stats.avg_heart_rate')).toBeTruthy();
    });

    it('renders the correct stat values', () => {
      renderWidget();
      expect(screen.getByText('12,842')).toBeTruthy();
      expect(screen.getByText('42.5k')).toBeTruthy();
      expect(screen.getByText('144 BPM')).toBeTruthy();
    });
  });

  // ── Active Challenges ──────────────────────────────────────────────────────

  describe('Active Challenges', () => {
    it('renders both challenge names and descriptions', () => {
      renderWidget();
      expect(screen.getByText('community.stats_widget.challenges.challenge1_name')).toBeTruthy();
      expect(screen.getByText('community.stats_widget.challenges.challenge1_desc')).toBeTruthy();
      expect(screen.getByText('community.stats_widget.challenges.challenge2_name')).toBeTruthy();
      expect(screen.getByText('community.stats_widget.challenges.challenge2_desc')).toBeTruthy();
    });

    it('renders the progress percentages', () => {
      renderWidget();
      expect(screen.getByText('73%')).toBeTruthy();
      expect(screen.getByText('49%')).toBeTruthy();
    });

    it('renders a progress bar for each challenge with the correct value', () => {
      renderWidget();
      const bars = document.querySelectorAll('.MuiLinearProgress-root');
      expect(bars.length).toBe(2);
      expect(bars[0].getAttribute('aria-valuenow')).toBe('73');
      expect(bars[1].getAttribute('aria-valuenow')).toBe('49');
    });
  });

});
