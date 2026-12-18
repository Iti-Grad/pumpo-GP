// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import MacroPanel from './MacroPanel';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultTargets = {
  calories: 2500,
  protein: 180,
  carbs: 300,
  fats: 80,
  water: 3,
  sodium: 2.3,
};

const defaultMacros = [
  { key: 'protein', label: 'Protein', sub: '4 kcal/g', value: 180, unit: 'g', ratio: '30%', color: '#22c55e' },
  { key: 'carbs', label: 'Carbs', sub: '4 kcal/g', value: 300, unit: 'g', ratio: '48%', color: '#3b82f6' },
  { key: 'fats', label: 'Fats', sub: '9 kcal/g', value: 80, unit: 'g', ratio: '22%', color: '#f59e0b' },
];

const defaultProps = {
  targets: defaultTargets,
  macros: defaultMacros,
  isLoading: false,
  isDark: true,
  t,
  isRTL: false,
  onUpdateTarget: vi.fn(),
};

const renderPanel = (props = {}) =>
  render(<MacroPanel {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('MacroPanel', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderPanel()).not.toThrow();
    });

    it('renders the daily target label', () => {
      renderPanel();
      expect(screen.getByText('coach.nutrition.daily_target')).toBeTruthy();
    });

    it('renders the edit hint', () => {
      renderPanel();
      expect(screen.getByText('CLICK ANY VALUE TO EDIT')).toBeTruthy();
    });

    it('renders the calories value and unit', () => {
      renderPanel();
      expect(screen.getByText('2500')).toBeTruthy();
      expect(screen.getByText('kcal')).toBeTruthy();
    });

    it('renders each macro label, sub-label, value, unit and ratio', () => {
      renderPanel();
      expect(screen.getByText('PROTEIN')).toBeTruthy();
     expect(screen.getAllByText('4 kcal/g').length).toBeGreaterThan(0);
      expect(screen.getByText('180')).toBeTruthy();
      expect(screen.getByText('30%')).toBeTruthy();
    });

    it('renders the micronutrients section with water and sodium', () => {
      renderPanel();
      expect(screen.getByText('coach.nutrition.micronutrients')).toBeTruthy();
      expect(screen.getByText('coach.nutrition.water')).toBeTruthy();
      expect(screen.getByText('coach.nutrition.sodium')).toBeTruthy();
      expect(screen.getByText('3')).toBeTruthy();
      expect(screen.getByText('2.3')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons instead of values while loading', () => {
      renderPanel({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
      expect(screen.queryByText('2500')).toBeNull();
    });

    it('still renders the daily target label while loading', () => {
      renderPanel({ isLoading: true });
      expect(screen.getByText('coach.nutrition.daily_target')).toBeTruthy();
    });
  });

  // ── Inline Editing — Calories ──────────────────────────────────────────────

  describe('Inline Editing — Calories', () => {
    it('shows an input pre-filled with the current value when clicked', () => {
      renderPanel();
      fireEvent.click(screen.getByText('2500'));
      expect(screen.getByDisplayValue('2500')).toBeTruthy();
    });

    it('calls onUpdateTarget with the new value when Enter is pressed', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('2500'));
      const input = screen.getByDisplayValue('2500');
      fireEvent.change(input, { target: { value: '2600' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateTarget).toHaveBeenCalledWith('calories', '2600');
    });

    it('calls onUpdateTarget when the check icon is clicked', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('2500'));
      const input = screen.getByDisplayValue('2500');
      fireEvent.change(input, { target: { value: '2700' } });
      const checkIcon = document.querySelector('svg[data-testid="CheckIcon"]');
      fireEvent.click(checkIcon.closest('button'));
      expect(onUpdateTarget).toHaveBeenCalledWith('calories', '2700');
    });

    it('does not call onUpdateTarget when Escape is pressed', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('2500'));
      const input = screen.getByDisplayValue('2500');
      fireEvent.change(input, { target: { value: '9999' } });
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(onUpdateTarget).not.toHaveBeenCalled();
    });

    it('reverts to the original value display after cancelling', () => {
      renderPanel();
      fireEvent.click(screen.getByText('2500'));
      const input = screen.getByDisplayValue('2500');
      fireEvent.change(input, { target: { value: '9999' } });
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(screen.getByText('2500')).toBeTruthy();
      expect(screen.queryByDisplayValue('9999')).toBeNull();
    });

    it('does not call onUpdateTarget when the close icon is clicked', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('2500'));
      const input = screen.getByDisplayValue('2500');
      fireEvent.change(input, { target: { value: '9999' } });
      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(onUpdateTarget).not.toHaveBeenCalled();
      expect(screen.getByText('2500')).toBeTruthy();
    });
  });

  // ── Inline Editing — Macros ────────────────────────────────────────────────

  describe('Inline Editing — Macros', () => {
    it('calls onUpdateTarget with the macro key when a macro value is edited', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('180'));
      const input = screen.getByDisplayValue('180');
      fireEvent.change(input, { target: { value: '190' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateTarget).toHaveBeenCalledWith('protein', '190');
    });
  });

  // ── Inline Editing — Micronutrients ───────────────────────────────────────

  describe('Inline Editing — Micronutrients', () => {
    it('calls onUpdateTarget with "water" when the water value is edited', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('3'));
      const input = screen.getByDisplayValue('3');
      fireEvent.change(input, { target: { value: '3.5' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateTarget).toHaveBeenCalledWith('water', '3.5');
    });

    it('calls onUpdateTarget with "sodium" when the sodium value is edited', () => {
      const onUpdateTarget = vi.fn();
      renderPanel({ onUpdateTarget });
      fireEvent.click(screen.getByText('2.3'));
      const input = screen.getByDisplayValue('2.3');
      fireEvent.change(input, { target: { value: '2.5' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateTarget).toHaveBeenCalledWith('sodium', '2.5');
    });
  });

});
