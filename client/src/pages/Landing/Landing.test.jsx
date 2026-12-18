// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Landing from './Landing';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../components/landing/LandingNavbar', () => ({
  default: () => <div data-testid="landing-navbar" />,
}));

vi.mock('../../components/landing/LandingHero', () => ({
  default: () => <div data-testid="landing-hero" />,
}));

vi.mock('../../components/landing/SocialProof', () => ({
  default: () => <div data-testid="social-proof" />,
}));

vi.mock('../../components/landing/OnboardingSection', () => ({
  default: () => <div data-testid="onboarding-section" />,
}));

vi.mock('../../components/landing/WorkoutLoggingSection', () => ({
  default: () => <div data-testid="workout-logging-section" />,
}));

vi.mock('../../components/landing/SocialFeedSection', () => ({
  default: () => <div data-testid="social-feed-section" />,
}));

vi.mock('../../components/landing/CTASection', () => ({
  default: () => <div data-testid="cta-section" />,
}));

vi.mock('../../components/landing/LandingFooter', () => ({
  default: () => <div data-testid="landing-footer" />,
}));

vi.mock('../../components/landing/StatsSection', () => ({
  default: () => <div data-testid="stats-section" />,
}));

vi.mock('../../components/landing/FlipCardsSection', () => ({
  default: () => <div data-testid="flip-cards-section" />,
}));

vi.mock('../../components/landing/CoachesSection', () => ({
  default: () => <div data-testid="coaches-section" />,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderLanding = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Landing Page', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderLanding()).not.toThrow();
    });

    it('renders the navbar', () => {
      renderLanding();
      expect(screen.getByTestId('landing-navbar')).toBeTruthy();
    });

    it('renders the hero section', () => {
      renderLanding();
      expect(screen.getByTestId('landing-hero')).toBeTruthy();
    });

    it('renders the social proof section', () => {
      renderLanding();
      expect(screen.getByTestId('social-proof')).toBeTruthy();
    });

    it('renders the stats section', () => {
      renderLanding();
      expect(screen.getByTestId('stats-section')).toBeTruthy();
    });

    it('renders the flip cards section', () => {
      renderLanding();
      expect(screen.getByTestId('flip-cards-section')).toBeTruthy();
    });

    it('renders the onboarding section', () => {
      renderLanding();
      expect(screen.getByTestId('onboarding-section')).toBeTruthy();
    });

    it('renders the workout logging section', () => {
      renderLanding();
      expect(screen.getByTestId('workout-logging-section')).toBeTruthy();
    });

    it('renders the social feed section', () => {
      renderLanding();
      expect(screen.getByTestId('social-feed-section')).toBeTruthy();
    });

    it('renders the coaches section', () => {
      renderLanding();
      expect(screen.getByTestId('coaches-section')).toBeTruthy();
    });

    it('renders the CTA section', () => {
      renderLanding();
      expect(screen.getByTestId('cta-section')).toBeTruthy();
    });

    it('renders the footer', () => {
      renderLanding();
      expect(screen.getByTestId('landing-footer')).toBeTruthy();
    });
  });

  // ── Structure ──────────────────────────────────────────────────────────────

  describe('Structure', () => {
    it('renders the scroll sentinel element', () => {
      renderLanding();
      expect(document.getElementById('scroll-sentinel')).toBeTruthy();
    });

    it('wraps the flip cards section inside a #features anchor', () => {
      renderLanding();
      const featuresAnchor = document.getElementById('features');
      const flipCards = screen.getByTestId('flip-cards-section');
      expect(featuresAnchor).toBeTruthy();
      expect(featuresAnchor.contains(flipCards)).toBe(true);
    });

    it('renders sections in the expected top-to-bottom order', () => {
      renderLanding();
      const order = [
        'landing-navbar',
        'landing-hero',
        'social-proof',
        'stats-section',
        'flip-cards-section',
        'onboarding-section',
        'workout-logging-section',
        'social-feed-section',
        'coaches-section',
        'cta-section',
        'landing-footer',
      ];

      const positions = order.map((testId) => {
        const el = screen.getByTestId(testId);
        // compareDocumentPosition to determine relative order
        return el;
      });

      for (let i = 0; i < positions.length - 1; i++) {
        const current = positions[i];
        const next = positions[i + 1];
        // DOCUMENT_POSITION_FOLLOWING (4) means `next` comes after `current`
        // eslint-disable-next-line no-bitwise
        const comparison = current.compareDocumentPosition(next);
        expect(comparison & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      }
    });
  });

});
