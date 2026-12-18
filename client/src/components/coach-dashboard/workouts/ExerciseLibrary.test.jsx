// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ExerciseLibrary from './ExerciseLibrary';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// @dnd-kit requires a DndContext provider around draggable elements;
// since drag-and-drop behavior itself isn't what we're testing here, we
// stub the hooks/components so the component renders without one.
vi.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }) => <>{children}</>,
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    isDragging: false,
  }),
  verticalListSortingStrategy: vi.fn(),
}));

vi.mock('@dnd-kit/utilities', () => ({
  CSS: { Transform: { toString: () => '' } },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  exercises: [],
  activeFilter: 'all',
  categories: [
    { key: 'all', label: 'All' },
    { key: 'strength', label: 'Strength' },
    { key: 'cardio', label: 'Cardio' },
  ],
  onFilterChange: vi.fn(),
  onOpenAdd: vi.fn(),
  isDark: true,
  accent: '#C6F135',
  isRTL: false,
};

const renderLibrary = (props = {}) =>
  render(<ExerciseLibrary {...defaultProps} {...props} />);

const mockExercise = (overrides = {}) => ({
  id: 'ex-1',
  name: 'Bench Press',
  target: 'Chest',
  img: 'https://example.com/bench.jpg',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ExerciseLibrary', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderLibrary()).not.toThrow();
    });

    it('renders the library title', () => {
      renderLibrary();
      expect(screen.getByText('Exercise Library')).toBeTruthy();
    });

    it('renders a chip for each category', () => {
      renderLibrary();
      expect(screen.getByText('All')).toBeTruthy();
      expect(screen.getByText('Strength')).toBeTruthy();
      expect(screen.getByText('Cardio')).toBeTruthy();
    });

    it('renders the add exercise button', () => {
      renderLibrary();
      expect(document.querySelector('svg[data-testid="AddIcon"]')).toBeTruthy();
    });
  });

  // ── Category Filtering ─────────────────────────────────────────────────────

  describe('Category Filtering', () => {
    it('calls onFilterChange with the category key when a chip is clicked', () => {
      const onFilterChange = vi.fn();
      renderLibrary({ onFilterChange });
      fireEvent.click(screen.getByText('Strength'));
      expect(onFilterChange).toHaveBeenCalledWith('strength');
    });

    it('calls onFilterChange with a different key for a different chip', () => {
      const onFilterChange = vi.fn();
      renderLibrary({ onFilterChange });
      fireEvent.click(screen.getByText('Cardio'));
      expect(onFilterChange).toHaveBeenCalledWith('cardio');
    });
  });

  // ── Add Exercise ───────────────────────────────────────────────────────────

  describe('Add Exercise', () => {
    it('calls onOpenAdd when the add button is clicked', () => {
      const onOpenAdd = vi.fn();
      renderLibrary({ onOpenAdd });
      const addIcon = document.querySelector('svg[data-testid="AddIcon"]');
      fireEvent.click(addIcon.closest('button'));
      expect(onOpenAdd).toHaveBeenCalled();
    });
  });

  // ── Exercise List ──────────────────────────────────────────────────────────

  describe('Exercise List', () => {
    it('shows the empty message when there are no exercises', () => {
      renderLibrary({ exercises: [] });
      expect(screen.getByText('No exercises in this category')).toBeTruthy();
    });

    it('renders exercise name and target', () => {
      renderLibrary({ exercises: [mockExercise({ name: 'Squat', target: 'Legs' })] });
      expect(screen.getByText('Squat')).toBeTruthy();
      expect(screen.getByText('Legs')).toBeTruthy();
    });

    it('renders the exercise image', () => {
      renderLibrary({ exercises: [mockExercise({ img: 'https://example.com/squat.jpg' })] });
      const images = document.querySelectorAll('img');
      const found = Array.from(images).some((img) => img.getAttribute('src') === 'https://example.com/squat.jpg');
      expect(found).toBe(true);
    });

    it('renders multiple exercises', () => {
      renderLibrary({
        exercises: [
          mockExercise({ id: '1', name: 'Bench Press' }),
          mockExercise({ id: '2', name: 'Squat' }),
        ],
      });
      expect(screen.getByText('Bench Press')).toBeTruthy();
      expect(screen.getByText('Squat')).toBeTruthy();
    });

    it('does not show the empty message when exercises exist', () => {
      renderLibrary({ exercises: [mockExercise()] });
      expect(screen.queryByText('No exercises in this category')).toBeNull();
    });
  });

});
