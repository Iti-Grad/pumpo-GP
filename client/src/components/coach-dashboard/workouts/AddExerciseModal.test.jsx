// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import AddExerciseModal from './AddExerciseModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  onAdd: vi.fn(),
  isDark: true,
};

const renderModal = (props = {}) =>
  render(<AddExerciseModal {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AddExerciseModal', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderModal()).not.toThrow();
    });

    it('renders the modal title when open', () => {
      renderModal();
      expect(screen.getByText('ADD EXERCISE TO LIBRARY')).toBeTruthy();
    });

    it('does not render the modal content when closed', () => {
      renderModal({ open: false });
      expect(screen.queryByText('ADD EXERCISE TO LIBRARY')).toBeNull();
    });

    it('renders the exercise name and target fields', () => {
      renderModal();
      expect(screen.getByLabelText('Exercise Name')).toBeTruthy();
      expect(screen.getByLabelText('Target / Muscle Group')).toBeTruthy();
    });

    it('renders the category label and default selection', () => {
      renderModal();
      expect(screen.getByText('CATEGORY')).toBeTruthy();
      expect(screen.getByText('Strength')).toBeTruthy();
    });

    it('renders the image URL field', () => {
      renderModal();
      expect(screen.getByLabelText('Image URL (optional)')).toBeTruthy();
    });

    it('renders CANCEL and ADD TO LIBRARY buttons', () => {
      renderModal();
      expect(screen.getByText('CANCEL')).toBeTruthy();
      expect(screen.getByText('ADD TO LIBRARY')).toBeTruthy();
    });
  });

  // ── Preview Card ───────────────────────────────────────────────────────────

  describe('Preview Card', () => {
    it('does not show a preview when the name is empty', () => {
      renderModal();
      expect(screen.queryByText('General')).toBeNull();
    });

    it('shows a preview card once a name is entered', () => {
      renderModal();
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Squat' } });
      expect(screen.getByText('Squat')).toBeTruthy();
    });

    it('shows "General" as the default target in the preview', () => {
      renderModal();
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Squat' } });
      expect(screen.getByText(/General/)).toBeTruthy();
    });

    it('shows the entered target in the preview', () => {
      renderModal();
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Squat' } });
      fireEvent.change(screen.getByLabelText('Target / Muscle Group'), { target: { value: 'Quads' } });
      expect(screen.getByText(/Quads/)).toBeTruthy();
    });
  });

  // ── Submit Button State ────────────────────────────────────────────────────

  describe('Submit Button State', () => {
    it('disables ADD TO LIBRARY when name is empty', () => {
      renderModal();
      const button = screen.getByText('ADD TO LIBRARY').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('enables ADD TO LIBRARY once a name is entered', () => {
      renderModal();
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Squat' } });
      const button = screen.getByText('ADD TO LIBRARY').closest('button');
      expect(button.disabled).toBe(false);
    });

    it('keeps ADD TO LIBRARY disabled when name is only whitespace', () => {
      renderModal();
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: '   ' } });
      const button = screen.getByText('ADD TO LIBRARY').closest('button');
      expect(button.disabled).toBe(true);
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────

  describe('Submission', () => {
    it('calls onAdd with the entered exercise data', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Deadlift' } });
      fireEvent.change(screen.getByLabelText('Target / Muscle Group'), { target: { value: 'Posterior Chain' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Deadlift',
          target: 'Posterior Chain',
          category: 'strength',
        })
      );
    });

    it('trims whitespace from the name and target', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: '  Deadlift  ' } });
      fireEvent.change(screen.getByLabelText('Target / Muscle Group'), { target: { value: '  Posterior Chain  ' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Deadlift', target: 'Posterior Chain' })
      );
    });

    it('defaults target to "General" when left empty', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Plank' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ target: 'General' }));
    });

    it('defaults the image to the fallback image when none is provided', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Plank' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(
        expect.objectContaining({
          img: expect.stringContaining('images.unsplash.com'),
        })
      );
    });

    it('uses the provided image URL when given', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Plank' } });
      fireEvent.change(screen.getByLabelText('Image URL (optional)'), {
        target: { value: 'https://example.com/plank.jpg' },
      });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(
        expect.objectContaining({ img: 'https://example.com/plank.jpg' })
      );
    });

    it('generates a unique id prefixed with "ex-custom-"', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Plank' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      const call = onAdd.mock.calls[0][0];
      expect(call.id).toMatch(/^ex-custom-\d+$/);
    });

    it('calls onClose after a successful submission', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Plank' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));
      expect(onClose).toHaveBeenCalled();
    });

    it('does not call onAdd when the name is empty', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      // button is disabled, but the handler itself also guards against empty names
      const button = screen.getByText('ADD TO LIBRARY').closest('button');
      expect(button.disabled).toBe(true);
      expect(onAdd).not.toHaveBeenCalled();
    });
  });

  // ── Category Selection ─────────────────────────────────────────────────────

  describe('Category Selection', () => {
    it('changes the selected category and reflects it in onAdd', () => {
      const onAdd = vi.fn();
      renderModal({ onAdd });
      const select = screen.getByText('Strength');
      fireEvent.mouseDown(select);
      const listbox = screen.getByRole('listbox');
      fireEvent.click(within(listbox).getByText('Cardio'));

      fireEvent.change(screen.getByLabelText('Exercise Name'), { target: { value: 'Running' } });
      fireEvent.click(screen.getByText('ADD TO LIBRARY'));

      expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ category: 'cardio' }));
    });
  });

  // ── Closing ────────────────────────────────────────────────────────────────

  describe('Closing', () => {
    it('calls onClose when CANCEL is clicked', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.click(screen.getByText('CANCEL'));
      expect(onClose).toHaveBeenCalled();
    });

    it('calls onClose when the close icon is clicked', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(onClose).toHaveBeenCalled();
    });
  });

});
