// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LandingFooter from './LandingFooter';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    create: (Component) => {
      const MotionComponent = (props) => {
        const { initial, animate, whileInView, viewport, transition, ...rest } = props;
        return <Component {...rest} />;
      };
      return MotionComponent;
    },
  },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderFooter = () =>
  render(
    <MemoryRouter>
      <LandingFooter />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LandingFooter Component', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderFooter()).not.toThrow();
    });

    it('renders brand name', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.brand')).toBeTruthy();
    });

    it('renders brand description', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.desc')).toBeTruthy();
    });

    it('renders copyright', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.copyright')).toBeTruthy();
    });
  });

  // ── Social Icons ───────────────────────────────────────────────────────────

  describe('Social Icons', () => {
    it('renders Instagram icon', () => {
      renderFooter();
      expect(document.querySelector('svg[data-testid="InstagramIcon"]')).toBeTruthy();
    });

    it('renders Twitter icon', () => {
      renderFooter();
      expect(document.querySelector('svg[data-testid="TwitterIcon"]')).toBeTruthy();
    });

    it('renders Facebook icon', () => {
      renderFooter();
      expect(document.querySelector('svg[data-testid="FacebookIcon"]')).toBeTruthy();
    });
  });

  // ── Menu Column ────────────────────────────────────────────────────────────

  describe('Menu Column', () => {
    it('renders menu title', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.menu_title')).toBeTruthy();
    });

    it('renders all 4 menu items', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.menu_programs')).toBeTruthy();
      expect(screen.getByText('landing.footer.menu_coaches')).toBeTruthy();
      expect(screen.getByText('landing.footer.menu_pricing')).toBeTruthy();
      expect(screen.getByText('landing.footer.menu_about')).toBeTruthy();
    });

    it('renders menu items as links', () => {
      renderFooter();
      const links = screen.getAllByRole('link');
      expect(links.length).toBeGreaterThanOrEqual(4);
    });
  });

  // ── Legal Column ───────────────────────────────────────────────────────────

  describe('Legal Column', () => {
    it('renders legal title', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.legal_title')).toBeTruthy();
    });

    it('renders all 3 legal items', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.legal_privacy')).toBeTruthy();
      expect(screen.getByText('landing.footer.legal_terms')).toBeTruthy();
      expect(screen.getByText('landing.footer.legal_cookies')).toBeTruthy();
    });
  });

  // ── Newsletter Column ──────────────────────────────────────────────────────

  describe('Newsletter Column', () => {
    it('renders newsletter title', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.newsletter_title')).toBeTruthy();
    });

    it('renders newsletter description', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.newsletter_desc')).toBeTruthy();
    });

    it('renders newsletter email input', () => {
      renderFooter();
      expect(screen.getByPlaceholderText('landing.footer.newsletter_placeholder')).toBeTruthy();
    });

    it('renders newsletter submit button', () => {
      renderFooter();
      expect(screen.getByText('landing.footer.newsletter_btn')).toBeTruthy();
    });
  });

});
