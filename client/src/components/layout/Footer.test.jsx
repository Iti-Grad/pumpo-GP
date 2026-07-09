// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Footer from './Footer';

// ─── Mocks ────────────────────────────────────────────────────────────────────

let mockIsRTL = false;

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: mockIsRTL }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderFooter = () => render(<Footer />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Footer', () => {

  beforeEach(() => {
    mockIsRTL = false;
    // Fix the system clock so the copyright year is deterministic.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-09T00:00:00Z'));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderFooter()).not.toThrow();
    });

    it('renders the PUMPO brand name', () => {
      renderFooter();
      expect(screen.getByText('PUMPO')).toBeTruthy();
    });

    it('renders the current year and "all rights reserved" text in the copyright line', () => {
      renderFooter();
      // "©", the year, "PUMPO", and the rights-reserved text are split across
      // separate text nodes/elements within the same Typography, so check the
      // combined text on the shared parent rather than an exact full match.
      const copyrightEl = screen.getByText('PUMPO').closest('.MuiTypography-root');
      expect(copyrightEl.textContent).toContain('2026');
      expect(copyrightEl.textContent).toContain('footer.all_rights_reserved');
    });

    it('renders all three footer links', () => {
      renderFooter();
      expect(screen.getByText('footer.privacy_policy')).toBeTruthy();
      expect(screen.getByText('footer.terms_of_service')).toBeTruthy();
      expect(screen.getByText('footer.contact_us')).toBeTruthy();
    });

    it('renders each link with an href', () => {
      renderFooter();
      expect(screen.getByText('footer.privacy_policy').getAttribute('href')).toBe('#');
      expect(screen.getByText('footer.terms_of_service').getAttribute('href')).toBe('#');
      expect(screen.getByText('footer.contact_us').getAttribute('href')).toBe('#');
    });
  });

});
