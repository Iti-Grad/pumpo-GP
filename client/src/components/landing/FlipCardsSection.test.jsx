// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import FlipCardsSection from './FlipCardsSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key }),
}));

let mockIsInView = true;

// framer-motion's DOM-measurement/IntersectionObserver-based behavior isn't
// meaningful in jsdom; strip motion-specific props and render plain elements,
// and stub useInView so StatRing's count-up effect can be tested deterministically.
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ initial, animate, whileInView, viewport, transition, children, ...rest }) => (
      <div {...rest}>{children}</div>
    ),
    circle: ({ initial, animate, transition, ...rest }) => <circle {...rest} />,
  },
  useInView: () => mockIsInView,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderFlipCards = () => render(<FlipCardsSection />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('FlipCardsSection', () => {

  beforeEach(() => {
    mockIsInView = true;
    // Make the StatRing count-up animation resolve in a single frame instead
    // of over ~1.5s of real requestAnimationFrame callbacks.
    let time = 0;
    global.requestAnimationFrame = vi.fn((cb) => {
      time += 5000;
      cb(time);
      return 1;
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderFlipCards()).not.toThrow();
    });

    it('renders the section label', () => {
      renderFlipCards();
      expect(screen.getByText('landing.flip_cards.label')).toBeTruthy();
    });

    it('renders the headline parts', () => {
      renderFlipCards();
      expect(screen.getByText('landing.flip_cards.headline_1')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.headline_2')).toBeTruthy();
    });

    it('renders the hover hint text on every card', () => {
      renderFlipCards();
      // there are 6 feature cards, each showing the same hint text
      expect(screen.getAllByText('landing.flip_cards.hover_hint').length).toBe(6);
    });
  });

  // ── Stat Rings ─────────────────────────────────────────────────────────────

  describe('Stat Rings', () => {
    it('renders all three stat labels', () => {
      renderFlipCards();
      expect(screen.getByText('landing.features.stat_accuracy')).toBeTruthy();
      expect(screen.getByText('landing.features.stat_gains')).toBeTruthy();
      expect(screen.getByText('landing.features.stat_satisfaction')).toBeTruthy();
    });

    it('animates each ring up to its target percentage', () => {
      renderFlipCards();
      expect(screen.getByText('94%')).toBeTruthy();
      expect(screen.getByText('78%')).toBeTruthy();
      expect(screen.getByText('88%')).toBeTruthy();
    });

    it('stays at 0% when the ring is not yet in view', () => {
      mockIsInView = false;
      renderFlipCards();
      const zeros = screen.getAllByText('0%');
      expect(zeros.length).toBe(3);
    });
  });

  // ── Feature Cards ──────────────────────────────────────────────────────────

  describe('Feature Cards', () => {
    it('renders a title for each of the 6 feature cards (front + back)', () => {
      renderFlipCards();
      // each card's back title duplicates the front title in the DOM (only
      // hidden visually via CSS backface-visibility), so each appears twice
      expect(screen.getAllByText('landing.flip_cards.ai_coaching_title').length).toBe(2);
      expect(screen.getAllByText('landing.flip_cards.nutrition_title').length).toBe(2);
      expect(screen.getAllByText('landing.flip_cards.analytics_title').length).toBe(2);
      expect(screen.getAllByText('landing.flip_cards.community_title').length).toBe(2);
      expect(screen.getAllByText('landing.flip_cards.realtime_title').length).toBe(2);
      expect(screen.getAllByText('landing.flip_cards.goal_title').length).toBe(2);
    });

    it('renders the back description for each card', () => {
      renderFlipCards();
      expect(screen.getByText('landing.flip_cards.ai_coaching_desc')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.nutrition_desc')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.analytics_desc')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.community_desc')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.realtime_desc')).toBeTruthy();
      expect(screen.getByText('landing.flip_cards.goal_desc')).toBeTruthy();
    });
  });

});
