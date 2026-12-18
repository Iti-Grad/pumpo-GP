// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import CoachingWidget from './CoachingWidget';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWidget = () => render(<CoachingWidget />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachingWidget', () => {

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
      expect(screen.getByText('community.coaching_widget.title')).toBeTruthy();
    });

    it('renders the headline', () => {
      renderWidget();
      expect(screen.getByText('community.coaching_widget.headline')).toBeTruthy();
    });

    it('renders the description in quotes', () => {
      renderWidget();
      expect(screen.getByText('"community.coaching_widget.description"')).toBeTruthy();
    });

    it('renders the coach avatar initial', () => {
      renderWidget();
      expect(screen.getByText('C')).toBeTruthy();
    });

    it('renders the coach name', () => {
      renderWidget();
      expect(screen.getByText('community.coaching_widget.coach_name')).toBeTruthy();
    });

    it('renders the performance lead label', () => {
      renderWidget();
      expect(screen.getByText('community.coaching_widget.performance_lead')).toBeTruthy();
    });

    it('renders the "read full" button', () => {
      renderWidget();
      expect(screen.getByText('community.coaching_widget.read_full')).toBeTruthy();
    });
  });

});
