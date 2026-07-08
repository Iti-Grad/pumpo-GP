// @vitest-environment jsdom
import { render, screen, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SocialFeedSection from './SocialFeedSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

let mockIsInView = true;

vi.mock('framer-motion', () => ({
  motion: {
    create: (Component) => {
      const MotionMock = ({ initial, animate, whileInView, viewport, transition, ...rest }) => (
        <Component {...rest} />
      );
      return MotionMock;
    },
  },
  useInView: () => mockIsInView,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = () => render(<SocialFeedSection />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('SocialFeedSection', () => {

  beforeEach(() => {
    mockIsInView = true;
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the overline', () => {
      renderSection();
      expect(screen.getByText('landing.social_feed.overline')).toBeTruthy();
    });

    it('renders the headline parts', () => {
      renderSection();
      // headline_1 and headline_2 are bare text nodes inside the same <h2>
      // (separated only by a <br/>), so no single element's full text equals
      // just one of them — match by substring on the heading instead.
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading.textContent).toContain('landing.social_feed.headline_1');
      expect(heading.textContent).toContain('landing.social_feed.headline_2');
      // headline_3 IS wrapped in its own span, so an exact match works.
      expect(screen.getByText('landing.social_feed.headline_3')).toBeTruthy();
    });

    it('renders the description', () => {
      renderSection();
      expect(screen.getByText('landing.social_feed.desc')).toBeTruthy();
    });

    it('renders both feed item titles and descriptions', () => {
      renderSection();
      expect(screen.getByText('landing.social_feed.public_feed_title')).toBeTruthy();
      expect(screen.getByText('landing.social_feed.public_feed_desc')).toBeTruthy();
      expect(screen.getByText('landing.social_feed.coaches_only_title')).toBeTruthy();
      expect(screen.getByText('landing.social_feed.coaches_only_desc')).toBeTruthy();
    });

    it('renders the mock coach name', () => {
      renderSection();
      expect(screen.getByText('Coach Alex')).toBeTruthy();
    });

    it('renders the "clients only" label', () => {
      renderSection();
      expect(screen.getByText('landing.social_feed.clients_only')).toBeTruthy();
    });

    it('renders the like, comment, and share icons', () => {
      renderSection();
      expect(document.querySelector('svg[data-testid="FavoriteIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="ChatBubbleOutlineOutlinedIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="ShareIcon"]')).toBeTruthy();
    });
  });

  // ── Typing Effect ──────────────────────────────────────────────────────────

  describe('Typing Effect', () => {
    it('shows no caption text before the card is in view', () => {
      mockIsInView = false;
      renderSection();
      // the typing container should be empty (no partial/full caption text)
      expect(screen.queryByText('landing.social_feed.coach_caption')).toBeNull();
    });

    it('progressively reveals the caption text once in view', () => {
      vi.useFakeTimers();
      mockIsInView = true;
      renderSection();

      const fullText = 'landing.social_feed.coach_caption';

      act(() => {
        vi.advanceTimersByTime(35 * 3); // reveal the first few characters
      });
      expect(screen.getByText(fullText.slice(0, 3))).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(35 * fullText.length);
      });
      expect(screen.getByText(fullText)).toBeTruthy();
    });
  });

});
