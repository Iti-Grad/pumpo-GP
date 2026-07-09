// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Support from './Support';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: 'dark' }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSupport = () =>
  render(
    <MemoryRouter>
      <Support />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Support Page', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSupport()).not.toThrow();
    });

    it('renders the breadcrumb', () => {
      renderSupport();
      expect(screen.getByText('Pumpo / Help Center')).toBeTruthy();
    });

    it('renders the heading', () => {
      renderSupport();
      expect(screen.getByText('help you?')).toBeTruthy();
    });

    it('renders the intro paragraph', () => {
      renderSupport();
      expect(
        screen.getByText('Browse the frequently asked questions below, or reach out to us directly via email.')
      ).toBeTruthy();
    });
  });

  // ── FAQ Categories ─────────────────────────────────────────────────────────

  describe('FAQ Categories', () => {
    it('renders all four FAQ category headers', () => {
      renderSupport();
      expect(screen.getByText('Workouts')).toBeTruthy();
      expect(screen.getByText('Nutrition')).toBeTruthy();
      expect(screen.getByText('Profile & Account')).toBeTruthy();
      expect(screen.getByText('Payments')).toBeTruthy();
    });

    it('renders all question titles', () => {
      renderSupport();
      expect(screen.getByText('How do I log a workout?')).toBeTruthy();
      expect(screen.getByText('Can I edit a workout log after submitting?')).toBeTruthy();
      expect(screen.getByText('How do I track my daily nutrition?')).toBeTruthy();
      expect(screen.getByText('Where can I see my nutrition targets?')).toBeTruthy();
      expect(screen.getByText('How do I update my profile information?')).toBeTruthy();
      expect(screen.getByText('How do I request a coach?')).toBeTruthy();
      expect(screen.getByText('What payment methods are accepted?')).toBeTruthy();
      expect(screen.getByText('How do I view my payment history?')).toBeTruthy();
    });
  });

  // ── Accordion Behavior ────────────────────────────────────────────────────

  describe('Accordion Behavior', () => {
    it('does not show the answer text before a question is expanded', () => {
      renderSupport();
      const answer = screen.queryByText(/Fill in the exercise details and submit\./);
      // MUI keeps AccordionDetails in the DOM but visually hidden when collapsed
      // (using aria-hidden / height collapse) rather than unmounting it, so we
      // check the collapsed state via the accordion's expanded attribute instead.
      const summary = screen.getByText('How do I log a workout?').closest('.MuiAccordionSummary-root');
      expect(summary.getAttribute('aria-expanded')).toBe('false');
    });

    it('expands a question when clicked, revealing its answer', () => {
      renderSupport();
      fireEvent.click(screen.getByText('How do I log a workout?'));
      const summary = screen.getByText('How do I log a workout?').closest('.MuiAccordionSummary-root');
      expect(summary.getAttribute('aria-expanded')).toBe('true');
      expect(
        screen.getByText(/Fill in the exercise details and submit\./)
      ).toBeTruthy();
    });

    it('collapses an expanded question when clicked again', () => {
      renderSupport();
      const question = screen.getByText('How do I log a workout?');
      fireEvent.click(question);
      fireEvent.click(question);
      const summary = question.closest('.MuiAccordionSummary-root');
      expect(summary.getAttribute('aria-expanded')).toBe('false');
    });

    it('expanding one question does not affect another', () => {
      renderSupport();
      fireEvent.click(screen.getByText('How do I log a workout?'));
      const otherSummary = screen
        .getByText('Can I edit a workout log after submitting?')
        .closest('.MuiAccordionSummary-root');
      expect(otherSummary.getAttribute('aria-expanded')).toBe('false');
    });
  });

  // ── Contact Card ───────────────────────────────────────────────────────────

  describe('Contact Card', () => {
    it('renders the "Still need help?" heading', () => {
      renderSupport();
      expect(screen.getByText('Still need help?')).toBeTruthy();
    });

    it('renders the response time note', () => {
      renderSupport();
      expect(screen.getByText('Our support team typically responds within 24 hours.')).toBeTruthy();
    });

    it('renders a mailto link with the support email', () => {
      renderSupport();
      const emailChip = screen.getByText('Email support@pumpo.app');
      const link = emailChip.closest('a');
      expect(link.getAttribute('href')).toBe('mailto:support@pumpo.app');
    });
  });

});
