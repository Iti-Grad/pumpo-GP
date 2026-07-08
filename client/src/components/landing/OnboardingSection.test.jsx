// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import OnboardingSection from './OnboardingSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    create: (Component) => {
      const MotionMock = ({ initial, animate, whileInView, viewport, transition, ...rest }) => (
        <Component {...rest} />
      );
      return MotionMock;
    },
  },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = () => render(<OnboardingSection />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('OnboardingSection', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the overline', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.overline')).toBeTruthy();
    });

    it('renders the headline parts', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.headline_1')).toBeTruthy();
      expect(screen.getByText('landing.onboarding.headline_2')).toBeTruthy();
    });

    it('renders the description', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.desc')).toBeTruthy();
    });

    it('renders the math engine title', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.math_engine_title')).toBeTruthy();
    });
  });

  // ── Onboarding Steps ───────────────────────────────────────────────────────

  describe('Onboarding Steps', () => {
    it('renders all three step labels', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.step_1')).toBeTruthy();
      expect(screen.getByText('landing.onboarding.step_2')).toBeTruthy();
      expect(screen.getByText('landing.onboarding.step_3')).toBeTruthy();
    });

    it('renders the step number badges 1, 2, and 3', () => {
      renderSection();
      expect(screen.getByText('1')).toBeTruthy();
      expect(screen.getByText('2')).toBeTruthy();
      expect(screen.getByText('3')).toBeTruthy();
    });
  });

  // ── Math Engine Stats ──────────────────────────────────────────────────────

  describe('Math Engine Stats', () => {
    it('renders all three stat labels', () => {
      renderSection();
      expect(screen.getByText('landing.onboarding.bmr_label')).toBeTruthy();
      expect(screen.getByText('landing.onboarding.tdee_label')).toBeTruthy();
      expect(screen.getByText('landing.onboarding.calorie_label')).toBeTruthy();
    });

    it('renders all three stat values', () => {
      renderSection();
      expect(screen.getByText('1,845 kcal')).toBeTruthy();
      expect(screen.getByText('2,450 kcal')).toBeTruthy();
      expect(screen.getByText('2,100 kcal')).toBeTruthy();
    });
  });

});
