import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Landing from './Landing';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../components/landing/LandingNavbar', () => ({
  default: () => <div data-testid="landing-navbar" />,
}));

vi.mock('../components/landing/LandingHero', () => ({
  default: () => <div data-testid="landing-hero" />,
}));

vi.mock('../components/landing/SocialProof', () => ({
  default: () => <div data-testid="social-proof" />,
}));

vi.mock('../components/landing/StatsSection', () => ({
  default: () => <div data-testid="stats-section" />,
}));

vi.mock('../components/landing/FlipCardsSection', () => ({
  default: () => <div data-testid="flip-cards-section" />,
}));

vi.mock('../components/landing/OnboardingSection', () => ({
  default: () => <div data-testid="onboarding-section" />,
}));

vi.mock('../components/landing/WorkoutLoggingSection', () => ({
  default: () => <div data-testid="workout-logging-section" />,
}));

vi.mock('../components/landing/SocialFeedSection', () => ({
  default: () => <div data-testid="social-feed-section" />,
}));

vi.mock('../components/landing/CTASection', () => ({
  default: () => <div data-testid="cta-section" />,
}));

vi.mock('../components/landing/LandingFooter', () => ({
  default: () => <div data-testid="landing-footer" />,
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderLanding()).not.toThrow();
    });

    it('renders LandingNavbar', () => {
      renderLanding();
      expect(screen.getByTestId('landing-navbar')).toBeInTheDocument();
    });

    it('renders LandingHero', () => {
      renderLanding();
      expect(screen.getByTestId('landing-hero')).toBeInTheDocument();
    });

    it('renders SocialProof', () => {
      renderLanding();
      expect(screen.getByTestId('social-proof')).toBeInTheDocument();
    });

    it('renders StatsSection', () => {
      renderLanding();
      expect(screen.getByTestId('stats-section')).toBeInTheDocument();
    });

    it('renders FlipCardsSection', () => {
      renderLanding();
      expect(screen.getByTestId('flip-cards-section')).toBeInTheDocument();
    });

    it('renders OnboardingSection', () => {
      renderLanding();
      expect(screen.getByTestId('onboarding-section')).toBeInTheDocument();
    });

    it('renders WorkoutLoggingSection', () => {
      renderLanding();
      expect(screen.getByTestId('workout-logging-section')).toBeInTheDocument();
    });

    it('renders SocialFeedSection', () => {
      renderLanding();
      expect(screen.getByTestId('social-feed-section')).toBeInTheDocument();
    });

    it('renders CTASection', () => {
      renderLanding();
      expect(screen.getByTestId('cta-section')).toBeInTheDocument();
    });

    it('renders LandingFooter', () => {
      renderLanding();
      expect(screen.getByTestId('landing-footer')).toBeInTheDocument();
    });
  });

  // ── Structure ──────────────────────────────────────────────────────────────

  describe('Structure', () => {
    it('renders features section with correct id', () => {
      renderLanding();
      const featuresBox = document.getElementById('features');
      expect(featuresBox).toBeInTheDocument();
    });

    it('renders scroll sentinel element', () => {
      renderLanding();
      const sentinel = document.getElementById('scroll-sentinel');
      expect(sentinel).toBeInTheDocument();
    });

    it('renders all 10 sections together without crashing', () => {
      renderLanding();
      expect(screen.getByTestId('landing-navbar')).toBeInTheDocument();
      expect(screen.getByTestId('landing-hero')).toBeInTheDocument();
      expect(screen.getByTestId('social-proof')).toBeInTheDocument();
      expect(screen.getByTestId('stats-section')).toBeInTheDocument();
      expect(screen.getByTestId('flip-cards-section')).toBeInTheDocument();
      expect(screen.getByTestId('onboarding-section')).toBeInTheDocument();
      expect(screen.getByTestId('workout-logging-section')).toBeInTheDocument();
      expect(screen.getByTestId('social-feed-section')).toBeInTheDocument();
      expect(screen.getByTestId('cta-section')).toBeInTheDocument();
      expect(screen.getByTestId('landing-footer')).toBeInTheDocument();
    });
  });

});
