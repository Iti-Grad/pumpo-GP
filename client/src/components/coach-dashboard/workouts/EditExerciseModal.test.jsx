// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import EditExerciseModal from './EditExerciseModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const mockWorkout = (overrides = {}) => ({
  uid: 'w1',
  name: 'Bench Press',
  technique: 'Tempo 2-0-1-0',
  stats: [
    { label: 'Sets', val: '3' },
    { label: 'Reps', val: '10' },
  ],
  ...overrides,
});

const defaultProps = {
  open: true,
  workout: mockWorkout(),
  onClose: vi.fn(),
  onSave: vi.fn(),
  isDark: true,
};

const renderModal = (props = {}) =>
  render(<EditExerciseModal {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('EditExerciseModal', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderModal()).not.toThrow();
    });

    it('renders nothing when there is no workout', () => {
      const { container } = renderModal({ workout: null });
      expect(container.innerHTML).toBe('');
    });

    it('renders the modal title', () => {
      renderModal();
      expect(screen.getByText('EDIT EXERCISE')).toBeTruthy();
    });

    it('pre-fills the name and technique fields', () => {
      renderModal({ workout: mockWorkout({ name: 'Squat', technique: 'Slow eccentric' }) });
      expect(screen.getByDisplayValue('Squat')).toBeTruthy();
      expect(screen.getByDisplayValue('Slow eccentric')).toBeTruthy();
    });

    it('renders the STATS section label', () => {
      renderModal();
      expect(screen.getByText('STATS')).toBeTruthy();
    });

    it('renders a label/value field pair for each stat', () => {
      renderModal({
        workout: mockWorkout({ stats: [{ label: 'Sets', val: '4' }, { label: 'Reps', val: '8' }] }),
      });
      expect(screen.getAllByDisplayValue('Sets').length).toBeGreaterThan(0);
      expect(screen.getByDisplayValue('4')).toBeTruthy();
      expect(screen.getAllByDisplayValue('Reps').length).toBeGreaterThan(0);
      expect(screen.getByDisplayValue('8')).toBeTruthy();
    });

    it('renders CANCEL and SAVE CHANGES buttons', () => {
      renderModal();
      expect(screen.getByText('CANCEL')).toBeTruthy();
      expect(screen.getByText('SAVE CHANGES')).toBeTruthy();
    });
  });

  // ── Editing Fields ─────────────────────────────────────────────────────────

  describe('Editing Fields', () => {
    it('updates the name field value when typed into', () => {
      renderModal({ workout: mockWorkout({ name: 'Bench Press' }) });
      const input = screen.getByDisplayValue('Bench Press');
      fireEvent.change(input, { target: { value: 'Incline Bench Press' } });
      expect(screen.getByDisplayValue('Incline Bench Press')).toBeTruthy();
    });

    it('updates a stat value when typed into', () => {
      renderModal({ workout: mockWorkout({ stats: [{ label: 'Sets', val: '3' }] }) });
      const input = screen.getByDisplayValue('3');
      fireEvent.change(input, { target: { value: '5' } });
      expect(screen.getByDisplayValue('5')).toBeTruthy();
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────

  describe('Submission', () => {
    it('calls onSave with the updated form when SAVE CHANGES is clicked', () => {
      const onSave = vi.fn();
      renderModal({ workout: mockWorkout({ name: 'Bench Press' }), onSave });
      const nameInput = screen.getByDisplayValue('Bench Press');
      fireEvent.change(nameInput, { target: { value: 'Incline Bench Press' } });
      fireEvent.click(screen.getByText('SAVE CHANGES'));

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Incline Bench Press' })
      );
    });

    it('calls onClose after saving', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.click(screen.getByText('SAVE CHANGES'));
      expect(onClose).toHaveBeenCalled();
    });

    it('preserves unedited stats when saving', () => {
      const onSave = vi.fn();
      renderModal({
        workout: mockWorkout({ stats: [{ label: 'Sets', val: '3' }, { label: 'Reps', val: '10' }] }),
        onSave,
      });
      fireEvent.click(screen.getByText('SAVE CHANGES'));

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          stats: [
            { label: 'Sets', val: '3' },
            { label: 'Reps', val: '10' },
          ],
        })
      );
    });
  });

  // ── Closing ────────────────────────────────────────────────────────────────

  describe('Closing', () => {
    it('calls onClose without calling onSave when CANCEL is clicked', () => {
      const onClose = vi.fn();
      const onSave = vi.fn();
      renderModal({ onClose, onSave });
      fireEvent.click(screen.getByText('CANCEL'));
      expect(onClose).toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('calls onClose when the close icon is clicked', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(onClose).toHaveBeenCalled();
    });

    it('renders nothing when open is false', () => {
      const { container } = renderModal({ open: false });
      expect(container.innerHTML).toBe('');
    });
  });

  // ── Workout Changes ────────────────────────────────────────────────────────

  describe('Workout Changes', () => {
    it('resyncs the form when a different workout (uid) is provided', () => {
      const { rerender } = renderModal({ workout: mockWorkout({ uid: 'w1', name: 'Bench Press' }) });
      expect(screen.getByDisplayValue('Bench Press')).toBeTruthy();

      rerender(
        <EditExerciseModal
          {...defaultProps}
          workout={mockWorkout({ uid: 'w2', name: 'Squat' })}
        />
      );

      expect(screen.getByDisplayValue('Squat')).toBeTruthy();
      expect(screen.queryByDisplayValue('Bench Press')).toBeNull();
    });

    it('keeps local edits when the same workout (uid) is passed again', () => {
      const { rerender } = renderModal({ workout: mockWorkout({ uid: 'w1', name: 'Bench Press' }) });
      const input = screen.getByDisplayValue('Bench Press');
      fireEvent.change(input, { target: { value: 'Edited Name' } });

      rerender(
        <EditExerciseModal
          {...defaultProps}
          workout={mockWorkout({ uid: 'w1', name: 'Bench Press' })}
        />
      );

      expect(screen.getByDisplayValue('Edited Name')).toBeTruthy();
    });
  });

});
