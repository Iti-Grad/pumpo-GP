// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import CoachFeedbackForm from './CoachFeedbackForm';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t }),
  };
});

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  clientName: 'John Doe',
  feedback: '',
  onFeedbackChange: vi.fn(),
  isSubmitting: false,
  onSubmit: vi.fn(),
  isDark: true,
  accent: '#C6F135',
};

const renderForm = (props = {}) =>
  render(<CoachFeedbackForm {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachFeedbackForm', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderForm()).not.toThrow();
    });

    it('renders the title with the client name', () => {
      renderForm({ clientName: 'John Doe' });
      expect(screen.getByText('coach.checkins.feedback_response — John Doe')).toBeTruthy();
    });

    it('renders the feedback textarea with the correct placeholder', () => {
      renderForm({ clientName: 'John Doe' });
      expect(screen.getByPlaceholderText('Write feedback for John Doe…')).toBeTruthy();
    });

    it('renders the send button label when not submitting', () => {
      renderForm({ isSubmitting: false, feedback: 'Great job' });
      expect(screen.getByText('coach.checkins.send_response')).toBeTruthy();
    });

    it('shows "..." on the button while submitting', () => {
      renderForm({ isSubmitting: true, feedback: 'Great job' });
      expect(screen.getByText('...')).toBeTruthy();
    });
  });

  // ── Textarea Interaction ──────────────────────────────────────────────────

  describe('Textarea Interaction', () => {
    it('displays the current feedback value', () => {
      renderForm({ feedback: 'Keep pushing!' });
      expect(screen.getByPlaceholderText(/Write feedback for/).value).toBe('Keep pushing!');
    });

    it('calls onFeedbackChange when typing', () => {
      const onFeedbackChange = vi.fn();
      renderForm({ onFeedbackChange });
      const textarea = screen.getByPlaceholderText(/Write feedback for/);
      fireEvent.change(textarea, { target: { value: 'New feedback' } });
      expect(onFeedbackChange).toHaveBeenCalledWith('New feedback');
    });
  });

  // ── Submit Button ──────────────────────────────────────────────────────────

  describe('Submit Button', () => {
    it('is disabled when feedback is empty', () => {
      renderForm({ feedback: '' });
      const button = screen.getByText('coach.checkins.send_response').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('is disabled when feedback is only whitespace', () => {
      renderForm({ feedback: '   ' });
      const button = screen.getByText('coach.checkins.send_response').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('is enabled when feedback has content', () => {
      renderForm({ feedback: 'Nice work this week' });
      const button = screen.getByText('coach.checkins.send_response').closest('button');
      expect(button.disabled).toBe(false);
    });

    it('is disabled while submitting even if feedback has content', () => {
      renderForm({ feedback: 'Nice work', isSubmitting: true });
      const button = screen.getByText('...').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('calls onSubmit when clicked with valid feedback', () => {
      const onSubmit = vi.fn();
      renderForm({ feedback: 'Nice work', onSubmit });
      fireEvent.click(screen.getByText('coach.checkins.send_response'));
      expect(onSubmit).toHaveBeenCalled();
    });

    it('does not call onSubmit when the button is disabled', () => {
      const onSubmit = vi.fn();
      renderForm({ feedback: '', onSubmit });
      fireEvent.click(screen.getByText('coach.checkins.send_response'));
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

});
