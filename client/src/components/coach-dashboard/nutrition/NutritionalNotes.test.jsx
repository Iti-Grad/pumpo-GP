// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import NutritionalNotes from './NutritionalNotes';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  notes: { metabolicStrategy: '', digestionNotes: '' },
  onUpdateNotes: vi.fn(),
  isDark: true,
  t,
  isRTL: false,
};

const renderNotes = (props = {}) =>
  render(<NutritionalNotes {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('NutritionalNotes', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderNotes()).not.toThrow();
    });

    it('renders the toolbar title', () => {
      renderNotes();
      expect(screen.getByText('coach.nutrition.coach_nutritional_notes')).toBeTruthy();
    });

    it('renders the four formatting toolbar buttons', () => {
      renderNotes();
      expect(document.querySelector('svg[data-testid="FormatBoldIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="FormatItalicIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="FormatListBulletedIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="LinkIcon"]')).toBeTruthy();
    });

    it('renders the metabolic strategy label', () => {
      renderNotes();
      expect(screen.getByText('coach.nutrition.metabolic_strategy')).toBeTruthy();
    });

    it('renders the digestion notes label', () => {
      renderNotes();
      expect(screen.getByText('coach.nutrition.digestion_notes')).toBeTruthy();
    });

    it('renders the metabolic strategy placeholder', () => {
      renderNotes();
      expect(
        screen.getByPlaceholderText(
          'Describe the metabolic strategy for this phase (e.g. glycogen supercompensation, caloric cycling…)'
        )
      ).toBeTruthy();
    });

    it('renders the digestion notes placeholder', () => {
      renderNotes();
      expect(
        screen.getByPlaceholderText(
          'Add digestion management notes (e.g. fasted weight tracking, adjustments to calorie ceiling…)'
        )
      ).toBeTruthy();
    });
  });

  // ── Note Values ────────────────────────────────────────────────────────────

  describe('Note Values', () => {
    it('displays the current metabolicStrategy value', () => {
      renderNotes({ notes: { metabolicStrategy: 'Cycle carbs on training days', digestionNotes: '' } });
      expect(screen.getByDisplayValue('Cycle carbs on training days')).toBeTruthy();
    });

    it('displays the current digestionNotes value', () => {
      renderNotes({ notes: { metabolicStrategy: '', digestionNotes: 'Track fasted weight daily' } });
      expect(screen.getByDisplayValue('Track fasted weight daily')).toBeTruthy();
    });
  });

  // ── Editing ────────────────────────────────────────────────────────────────

  describe('Editing', () => {
    it('calls onUpdateNotes with "metabolicStrategy" when that field changes', () => {
      const onUpdateNotes = vi.fn();
      renderNotes({ onUpdateNotes });
      const field = screen.getByPlaceholderText(
        'Describe the metabolic strategy for this phase (e.g. glycogen supercompensation, caloric cycling…)'
      );
      fireEvent.change(field, { target: { value: 'New strategy notes' } });
      expect(onUpdateNotes).toHaveBeenCalledWith('metabolicStrategy', 'New strategy notes');
    });

    it('calls onUpdateNotes with "digestionNotes" when that field changes', () => {
      const onUpdateNotes = vi.fn();
      renderNotes({ onUpdateNotes });
      const field = screen.getByPlaceholderText(
        'Add digestion management notes (e.g. fasted weight tracking, adjustments to calorie ceiling…)'
      );
      fireEvent.change(field, { target: { value: 'New digestion notes' } });
      expect(onUpdateNotes).toHaveBeenCalledWith('digestionNotes', 'New digestion notes');
    });
  });

});
