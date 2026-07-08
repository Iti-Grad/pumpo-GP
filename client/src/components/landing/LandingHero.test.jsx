// @vitest-environment jsdom
import { render, screen, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LandingHero from './LandingHero';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    isRTL: false,
  }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    create: (Component) => {
      const MotionComponent = (props) => {
        const { variants, initial, animate, custom, ...rest } = props;
        return <Component {...rest} />;
      };
      return MotionComponent;
    },
  },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderHero = () =>
  render(
    <MemoryRouter>
      <LandingHero />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LandingHero Component', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderHero()).not.toThrow();
    });

    it('renders the badge text', () => {
      renderHero();
      expect(screen.getByText('landing.hero.badge')).toBeTruthy();
    });

    it('renders headline part 1', () => {
      renderHero();
      expect(screen.getByText('landing.hero.headline_1')).toBeTruthy();
    });

    it('renders headline part 2', () => {
      renderHero();
      expect(screen.getByText('landing.hero.headline_2')).toBeTruthy();
    });

    it('renders headline part 3', () => {
      renderHero();
      expect(screen.getByText('landing.hero.headline_3')).toBeTruthy();
    });

    it('renders the subtitle', () => {
      renderHero();
      expect(screen.getByText('landing.hero.subtitle')).toBeTruthy();
    });

    it('renders the primary CTA button', () => {
      renderHero();
      expect(screen.getByText('landing.hero.cta_primary')).toBeTruthy();
    });

    it('renders the secondary CTA button', () => {
      renderHero();
      expect(screen.getByText('landing.hero.cta_secondary')).toBeTruthy();
    });

    it('renders the scroll indicator text', () => {
      renderHero();
      expect(screen.getByText('landing.hero.scroll')).toBeTruthy();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('primary CTA links to /register', () => {
      renderHero();
      const link = screen.getByText('landing.hero.cta_primary').closest('a');
      expect(link).toHaveAttribute('href', '/register');
    });
  });

  // ── GlitchText Behavior ────────────────────────────────────────────────────

  describe('GlitchText Behavior', () => {
    it('renders headline text immediately without glitch layers', () => {
      renderHero();
      // Only one instance of each headline text before the glitch timeout fires
      const matches = screen.getAllByText('landing.hero.headline_1');
      expect(matches.length).toBe(1);
    });

    it('adds glitch layers after 500ms', () => {
      renderHero();
      act(() => { vi.advanceTimersByTime(600); });
      const matches = screen.getAllByText('landing.hero.headline_1');
      // main text + 2 glitch layer duplicates = 3
      expect(matches.length).toBeGreaterThan(1);
    });

    it('removes glitch layers after 1800ms', () => {
      renderHero();
      act(() => { vi.advanceTimersByTime(2000); });
      const matches = screen.getAllByText('landing.hero.headline_1');
      expect(matches.length).toBe(1);
    });
  });

});
