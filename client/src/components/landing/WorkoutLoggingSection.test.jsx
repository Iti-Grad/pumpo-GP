// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import WorkoutLoggingSection from './WorkoutLoggingSection';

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

const renderSection = () => render(<WorkoutLoggingSection />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('WorkoutLoggingSection', () => {

  beforeEach(() => {
    mockIsInView = true;
    // Resolve the volume count-up animation in a single frame instead of
    // over ~1.5s of real requestAnimationFrame callbacks.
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
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the session title', () => {
      renderSection();
      expect(screen.getByText('landing.workout_logging.session_title')).toBeTruthy();
    });

    it('renders the completion percentage', () => {
      renderSection();
      expect(screen.getByText('65% landing.workout_logging.complete')).toBeTruthy();
    });

    it('renders the progress bar at 65%', () => {
      renderSection();
      const bar = document.querySelector('.MuiLinearProgress-root');
      expect(bar.getAttribute('aria-valuenow')).toBe('65');
    });

    it('renders the overline, headline parts, and description', () => {
      renderSection();
      expect(screen.getByText('landing.workout_logging.overline')).toBeTruthy();
      // headline_1 and headline_2 are bare text nodes inside the same <h2>
      // (separated only by a <br/>), so no single element's full text equals
      // just one of them — match by substring on the heading instead.
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading.textContent).toContain('landing.workout_logging.headline_1');
      expect(heading.textContent).toContain('landing.workout_logging.headline_2');
      // headline_3 IS wrapped in its own span, so an exact match works.
      expect(screen.getByText('landing.workout_logging.headline_3')).toBeTruthy();
    });

    it('renders the volume formula', () => {
      renderSection();
      expect(screen.getByText('V = Σ (sets × reps × weight)')).toBeTruthy();
    });
  });

  // ── Exercise List ──────────────────────────────────────────────────────────

  describe('Exercise List', () => {
    it('renders all three exercises with their sets and weight', () => {
      renderSection();
      expect(screen.getByText('Bench Press')).toBeTruthy();
      expect(screen.getByText('3/4 SETS • 100kg')).toBeTruthy();
      expect(screen.getByText('Incline DB Press')).toBeTruthy();
      expect(screen.getByText('2/3 SETS • 32kg')).toBeTruthy();
      expect(screen.getByText('Lateral Raises')).toBeTruthy();
      expect(screen.getByText('0/3 SETS • 12kg')).toBeTruthy();
    });
  });

  // ── Session Volume Counter ─────────────────────────────────────────────────

  describe('Session Volume Counter', () => {
    it('renders the session volume label', () => {
      renderSection();
      expect(screen.getByText('landing.workout_logging.session_volume')).toBeTruthy();
    });

    it('counts up to the target volume once in view', () => {
      renderSection();
      expect(screen.getByText('8,450 KG')).toBeTruthy();
    });

    it('stays at 0 when not yet in view', () => {
      mockIsInView = false;
      renderSection();
      expect(screen.getByText('0 KG')).toBeTruthy();
    });
  });

});
