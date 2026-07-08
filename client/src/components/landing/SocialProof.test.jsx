// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import SocialProof from './SocialProof';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ animate, transition, children, ...rest }) => <div {...rest}>{children}</div>,
  },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = () => render(<SocialProof />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('SocialProof', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the "trusted by" label', () => {
      renderSection();
      expect(screen.getByText('landing.social_proof.trusted_by')).toBeTruthy();
    });
  });

  // ── Brand Marquee ──────────────────────────────────────────────────────────

  describe('Brand Marquee', () => {
    it('renders each unique brand name twice (duplicated for the seamless scroll loop)', () => {
      renderSection();
      expect(screen.getAllByText('PUMPO').length).toBe(2);
      expect(screen.getAllByText('TITANFIT').length).toBe(2);
      expect(screen.getAllByText('COREBASE').length).toBe(2);
      expect(screen.getAllByText('LEVELUP').length).toBe(2);
      expect(screen.getAllByText('PUREPOWER').length).toBe(2);
    });

    it('renders a star marker for every brand entry (10 total)', () => {
      renderSection();
      expect(screen.getAllByText('★').length).toBe(10);
    });
  });

});
