// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import StatsSection from './StatsSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    create: (Component) => {
      const MotionMock = ({ initial, animate, transition, ...rest }) => <Component {...rest} />;
      return MotionMock;
    },
  },
  useInView: () => true,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = () => render(<StatsSection />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StatsSection', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the section label', () => {
      renderSection();
      expect(screen.getByText('landing.stats.label')).toBeTruthy();
    });
  });

  // ── Stats ──────────────────────────────────────────────────────────────────

  describe('Stats', () => {
    it('renders all four stat values', () => {
      renderSection();
      expect(screen.getByText('100K+')).toBeTruthy();
      expect(screen.getByText('8M+')).toBeTruthy();
      expect(screen.getByText('99%')).toBeTruthy();
      expect(screen.getByText('4.9★')).toBeTruthy();
    });

    it('renders all four stat labels', () => {
      renderSection();
      expect(screen.getByText('landing.stats.athletes')).toBeTruthy();
      expect(screen.getByText('landing.stats.workouts')).toBeTruthy();
      expect(screen.getByText('landing.stats.satisfaction')).toBeTruthy();
      expect(screen.getByText('landing.stats.app_rating')).toBeTruthy();
    });
  });

});
