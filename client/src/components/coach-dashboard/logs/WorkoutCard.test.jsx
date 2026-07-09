// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import WorkoutCard from './WorkoutCard';

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const mockLog = (overrides = {}) => ({
  _id: 'log-1',
  status: 'pending',
  date: '2026-03-05T00:00:00.000Z',
  exercises: [],
  ...overrides,
});

const defaultProps = {
  log: mockLog(),
  accent: '#C6F135',
  isDark: true,
  isRTL: false,
  t,
  onMarkReviewed: vi.fn(),
};

const renderCard = (props = {}) =>
  render(<WorkoutCard {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('WorkoutCard', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCard()).not.toThrow();
    });

    it('renders the workouts tab label', () => {
      renderCard();
      expect(screen.getByText('coach.logs.tab_workouts')).toBeTruthy();
    });

    it('falls back to createdAt when date is missing', () => {
      renderCard({ log: mockLog({ date: null, createdAt: '2026-06-10T00:00:00.000Z' }) });
      // just verify some date text rendered rather than an exact string,
      // to avoid depending on the test runner's local timezone
      expect(screen.getByText(/2026/)).toBeTruthy();
    });

    it('shows "—" when there is no date at all', () => {
      renderCard({ log: mockLog({ date: null, createdAt: null }) });
      expect(screen.getByText('—')).toBeTruthy();
    });
  });

  // ── Exercise Count Chip ────────────────────────────────────────────────────

  describe('Exercise Count Chip', () => {
    it('shows the correct number of exercises', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Squat' }, { exerciseName: 'Bench' }] }) });
      expect(screen.getByText('2 coach.logs.exercises')).toBeTruthy();
    });

    it('shows 0 exercises when the exercises array is empty', () => {
      renderCard({ log: mockLog({ exercises: [] }) });
      expect(screen.getByText('0 coach.logs.exercises')).toBeTruthy();
    });

    it('shows 0 exercises when exercises is missing entirely', () => {
      renderCard({ log: mockLog({ exercises: undefined }) });
      expect(screen.getByText('0 coach.logs.exercises')).toBeTruthy();
    });
  });

  // ── Status Chip ────────────────────────────────────────────────────────────

  describe('Status Chip', () => {
    it('shows the pending status label when the log is pending', () => {
      renderCard({ log: mockLog({ status: 'pending' }) });
      expect(screen.getByText('coach.logs.status_pending')).toBeTruthy();
    });

    it('shows the reviewed status label when the log is reviewed', () => {
      renderCard({ log: mockLog({ status: 'reviewed' }) });
      expect(screen.getByText('coach.logs.status_reviewed')).toBeTruthy();
    });

    it('calls onMarkReviewed with the log id when a pending chip is clicked', async () => {
      const onMarkReviewed = vi.fn().mockResolvedValueOnce({});
      renderCard({ log: mockLog({ _id: 'log-99', status: 'pending' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_pending'));

      await waitFor(() => {
        expect(onMarkReviewed).toHaveBeenCalledWith('log-99', 'reviewed');
      });
    });

    it('does not call onMarkReviewed when a reviewed chip is clicked', () => {
      const onMarkReviewed = vi.fn();
      renderCard({ log: mockLog({ status: 'reviewed' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_reviewed'));
      expect(onMarkReviewed).not.toHaveBeenCalled();
    });

    it('shows a loading spinner while marking as reviewed', async () => {
      let resolvePromise;
      const onMarkReviewed = vi.fn(() => new Promise((res) => { resolvePromise = res; }));
      renderCard({ log: mockLog({ status: 'pending' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_pending'));

      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
      });

      resolvePromise({});
    });

    it('does not trigger a second call while already loading', () => {
      let resolvePromise;
      const onMarkReviewed = vi.fn(() => new Promise((res) => { resolvePromise = res; }));
      renderCard({ log: mockLog({ status: 'pending' }), onMarkReviewed });

      const chip = screen.getByText('coach.logs.status_pending');
      fireEvent.click(chip);
      fireEvent.click(chip);

      expect(onMarkReviewed).toHaveBeenCalledTimes(1);
      resolvePromise({});
    });
  });

  // ── Exercise List ──────────────────────────────────────────────────────────

  describe('Exercise List', () => {
    it('shows the "no exercises" message when there are none', () => {
      renderCard({ log: mockLog({ exercises: [] }) });
      expect(screen.getByText('coach.logs.no_exercises')).toBeTruthy();
    });

    it('renders the exercise name', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Deadlift' }] }) });
      expect(screen.getByText('Deadlift')).toBeTruthy();
    });

    it('renders sets and reps when sets is present', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Squat', sets: 4, reps: 8 }] }) });
      expect(screen.getByText('4 × 8')).toBeTruthy();
    });

    it('shows "—" for reps when reps is missing but sets is present', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Squat', sets: 3, reps: null }] }) });
      expect(screen.getByText('3 × —')).toBeTruthy();
    });

    it('does not render sets/reps when sets is missing', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Plank' }] }) });
      expect(screen.queryByText(/×/)).toBeNull();
    });

    it('renders the weight when present', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Bench Press', weight: 80 }] }) });
      expect(screen.getByText('80 kg')).toBeTruthy();
    });

    it('does not render weight when missing', () => {
      renderCard({ log: mockLog({ exercises: [{ exerciseName: 'Plank' }] }) });
      expect(screen.queryByText(/kg$/)).toBeNull();
    });

    it('renders multiple exercises', () => {
      renderCard({
        log: mockLog({
          exercises: [
            { exerciseName: 'Squat', sets: 4, reps: 8, weight: 100 },
            { exerciseName: 'Bench Press', sets: 3, reps: 10, weight: 60 },
          ],
        }),
      });
      expect(screen.getByText('Squat')).toBeTruthy();
      expect(screen.getByText('Bench Press')).toBeTruthy();
      expect(screen.getByText('100 kg')).toBeTruthy();
      expect(screen.getByText('60 kg')).toBeTruthy();
    });
  });

});
