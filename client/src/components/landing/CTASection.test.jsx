// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CTASection from './CTASection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key }),
}));

// framer-motion's `whileInView`/IntersectionObserver-based animations aren't
// meaningful in jsdom and can cause issues; strip the motion-specific props
// and just render the underlying component.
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

const renderSection = () =>
  render(
    <MemoryRouter>
      <CTASection />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CTASection', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the first headline part', () => {
      renderSection();
      expect(screen.getByText('landing.cta.headline_1')).toBeTruthy();
    });

    it('renders the accent headline part', () => {
      renderSection();
      expect(screen.getByText('landing.cta.headline_2')).toBeTruthy();
    });

    it('renders the subtitle', () => {
      renderSection();
      expect(screen.getByText('landing.cta.subtitle')).toBeTruthy();
    });

    it('renders the primary button', () => {
      renderSection();
      expect(screen.getByText('landing.cta.primary')).toBeTruthy();
    });

    it('renders the secondary button', () => {
      renderSection();
      expect(screen.getByText('landing.cta.secondary')).toBeTruthy();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('links the primary button to /register', () => {
      renderSection();
      const link = screen.getByText('landing.cta.primary').closest('a');
      expect(link.getAttribute('href')).toBe('/register');
    });
  });

});
