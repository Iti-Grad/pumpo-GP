// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import MealBuilder from './MealBuilder';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const mockMeal = (overrides = {}) => ({
  num: 1,
  name: 'Breakfast',
  time: '8:00 AM',
  tag: 'AM',
  sources: [{ label: 'PROTEIN', val: '30g', full: false }],
  ...overrides,
});

const defaultProps = {
  meals: [],
  isLoading: false,
  isDark: true,
  t,
  isRTL: false,
  onAddMeal: vi.fn(),
  onDeleteMeal: vi.fn(),
  onUpdateMeal: vi.fn(),
  onAddSource: vi.fn(),
  onDeleteSource: vi.fn(),
  onUpdateSource: vi.fn(),
};

const renderBuilder = (props = {}) =>
  render(<MealBuilder {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('MealBuilder', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderBuilder()).not.toThrow();
    });

    it('renders the builder title', () => {
      renderBuilder();
      expect(screen.getByText('coach.nutrition.builder')).toBeTruthy();
    });

    it('renders the ADD MEAL button', () => {
      renderBuilder();
      expect(screen.getByText('coach.nutrition.add_meal')).toBeTruthy();
    });

    it('calls onAddMeal when the ADD MEAL button is clicked', () => {
      const onAddMeal = vi.fn();
      renderBuilder({ onAddMeal });
      fireEvent.click(screen.getByText('coach.nutrition.add_meal'));
      expect(onAddMeal).toHaveBeenCalled();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons while loading', () => {
      renderBuilder({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('does not render meal cards while loading', () => {
      renderBuilder({ isLoading: true, meals: [mockMeal()] });
      expect(screen.queryByText('Breakfast')).toBeNull();
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows the empty message when there are no meals', () => {
      renderBuilder({ meals: [] });
      expect(screen.getByText('No meals yet — click ADD MEAL to start')).toBeTruthy();
    });
  });

  // ── Meal Card ──────────────────────────────────────────────────────────────

  describe('Meal Card', () => {
    it('renders the meal number badge', () => {
      renderBuilder({ meals: [mockMeal({ num: 2 })] });
      expect(screen.getByText('2')).toBeTruthy();
    });

    it('renders the meal name, time and tag', () => {
      renderBuilder({ meals: [mockMeal({ name: 'Lunch', time: '1:00 PM', tag: 'PM' })] });
      expect(screen.getByText('Lunch')).toBeTruthy();
      expect(screen.getByText('1:00 PM')).toBeTruthy();
      expect(screen.getByText('PM')).toBeTruthy();
    });

    it('renders multiple meals', () => {
      renderBuilder({
        meals: [mockMeal({ name: 'Breakfast' }), mockMeal({ name: 'Lunch' }), mockMeal({ name: 'Dinner' })],
      });
      expect(screen.getByText('Breakfast')).toBeTruthy();
      expect(screen.getByText('Lunch')).toBeTruthy();
      expect(screen.getByText('Dinner')).toBeTruthy();
    });

    it('renders the ADD FOOD button for a meal', () => {
      renderBuilder({ meals: [mockMeal()] });
      expect(screen.getByText('ADD FOOD')).toBeTruthy();
    });

    it('calls onAddSource with the meal index when ADD FOOD is clicked', () => {
      const onAddSource = vi.fn();
      renderBuilder({ meals: [mockMeal()], onAddSource });
      fireEvent.click(screen.getByText('ADD FOOD'));
      expect(onAddSource).toHaveBeenCalledWith(0);
    });

    it('calls onDeleteMeal with the meal index when the meal delete icon is clicked', () => {
      const onDeleteMeal = vi.fn();
      renderBuilder({ meals: [mockMeal()], onDeleteMeal });
      // the meal header (with its delete icon) renders before the source rows,
      // so the meal-level delete icon is the first DeleteIcon in the DOM.
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcons[0].closest('button'));
      expect(onDeleteMeal).toHaveBeenCalledWith(0);
    });
  });

  // ── Source Row ─────────────────────────────────────────────────────────────

  describe('Source Row', () => {
    it('renders the source label and value', () => {
      renderBuilder({ meals: [mockMeal({ sources: [{ label: 'CARBS', val: '50g', full: false }] })] });
      expect(screen.getByText('CARBS')).toBeTruthy();
      expect(screen.getByText('50g')).toBeTruthy();
    });

    it('shows "—" when the source value is empty', () => {
      renderBuilder({ meals: [mockMeal({ sources: [{ label: 'FAT', val: '', full: false }] })] });
      expect(screen.getByText('—')).toBeTruthy();
    });

    it('calls onDeleteSource with the meal and source index when its delete icon is clicked', () => {
      const onDeleteSource = vi.fn();
      renderBuilder({
        meals: [mockMeal({ sources: [{ label: 'PROTEIN', val: '30g', full: false }] })],
        onDeleteSource,
      });
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      // index 0 is the meal-level delete icon (header renders first),
      // index 1 is the source row's own delete icon.
      fireEvent.click(deleteIcons[1].closest('button'));
      expect(onDeleteSource).toHaveBeenCalledWith(0, 0);
    });
  });

  // ── Editable Cell — Meal Name ──────────────────────────────────────────────

  describe('Editable Cell — Meal Name', () => {
    it('shows a text input pre-filled with the current value when clicked', () => {
      renderBuilder({ meals: [mockMeal({ name: 'Breakfast' })] });
      fireEvent.click(screen.getByText('Breakfast'));
      expect(screen.getByDisplayValue('Breakfast')).toBeTruthy();
    });

    it('commits the new value on blur', () => {
      const onUpdateMeal = vi.fn();
      renderBuilder({ meals: [mockMeal({ name: 'Breakfast' })], onUpdateMeal });
      fireEvent.click(screen.getByText('Breakfast'));
      const input = screen.getByDisplayValue('Breakfast');
      fireEvent.change(input, { target: { value: 'Brunch' } });
      fireEvent.blur(input);
      expect(onUpdateMeal).toHaveBeenCalledWith(0, 'name', 'Brunch');
    });

    it('commits the new value when Enter is pressed', () => {
      const onUpdateMeal = vi.fn();
      renderBuilder({ meals: [mockMeal({ name: 'Breakfast' })], onUpdateMeal });
      fireEvent.click(screen.getByText('Breakfast'));
      const input = screen.getByDisplayValue('Breakfast');
      fireEvent.change(input, { target: { value: 'Brunch' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateMeal).toHaveBeenCalledWith(0, 'name', 'Brunch');
    });

    it('does not commit when the value is unchanged on blur', () => {
      const onUpdateMeal = vi.fn();
      renderBuilder({ meals: [mockMeal({ name: 'Breakfast' })], onUpdateMeal });
      fireEvent.click(screen.getByText('Breakfast'));
      const input = screen.getByDisplayValue('Breakfast');
      fireEvent.blur(input);
      expect(onUpdateMeal).not.toHaveBeenCalled();
    });

    it('discards changes when Escape is pressed', () => {
      const onUpdateMeal = vi.fn();
      renderBuilder({ meals: [mockMeal({ name: 'Breakfast' })], onUpdateMeal });
      fireEvent.click(screen.getByText('Breakfast'));
      const input = screen.getByDisplayValue('Breakfast');
      fireEvent.change(input, { target: { value: 'Ruined' } });
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(onUpdateMeal).not.toHaveBeenCalled();
      expect(screen.getByText('Breakfast')).toBeTruthy();
    });
  });

  // ── Editable Cell — Source Label (uppercase transform) ────────────────────

  describe('Editable Cell — Source Label', () => {
    it('uppercases the label value before calling onUpdateSource', () => {
      const onUpdateSource = vi.fn();
      renderBuilder({
        meals: [mockMeal({ sources: [{ label: 'PROTEIN', val: '30g', full: false }] })],
        onUpdateSource,
      });
      fireEvent.click(screen.getByText('PROTEIN'));
      const input = screen.getByDisplayValue('PROTEIN');
      fireEvent.change(input, { target: { value: 'fiber' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onUpdateSource).toHaveBeenCalledWith(0, 0, 'label', 'FIBER');
    });
  });

});
