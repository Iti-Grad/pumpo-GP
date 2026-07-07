// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import WorkoutPlanner from './WorkoutPlanner';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

vi.mock('@dnd-kit/core', () => ({
  useDroppable: () => ({ isOver: false, setNodeRef: vi.fn() }),
}));

vi.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }) => <>{children}</>,
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
  verticalListSortingStrategy: vi.fn(),
}));

vi.mock('@dnd-kit/utilities', () => ({
  CSS: { Transform: { toString: () => '' } },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const mockWorkout = (overrides = {}) => ({
  uid: 'w1',
  name: 'Bench Press',
  technique: 'Tempo 2-0-1-0',
  stats: [{ label: 'Sets', val: '3' }],
  ...overrides,
});

const mockSession = (overrides = {}) => ({
  id: 's1',
  day: 'Monday',
  workouts: [],
  ...overrides,
});

const defaultProps = {
  sessions: [],
  isLoading: false,
  isDark: true,
  t,
  isRTL: false,
  onDayChange: vi.fn(),
  onDeleteSession: vi.fn(),
  onDeleteWorkout: vi.fn(),
  onOpenEdit: vi.fn(),
  onAddDay: vi.fn(),
};

const renderPlanner = (props = {}) =>
  render(<WorkoutPlanner {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('WorkoutPlanner', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderPlanner()).not.toThrow();
    });

    it('renders a day card for each session', () => {
      renderPlanner({ sessions: [mockSession({ id: 's1', day: 'Monday' }), mockSession({ id: 's2', day: 'Tuesday' })] });
      expect(screen.getByText('MONDAY')).toBeTruthy();
      expect(screen.getByText('TUESDAY')).toBeTruthy();
    });

    it('shows the ADD DAY card when there are fewer than 7 sessions', () => {
      renderPlanner({ sessions: [mockSession()] });
      expect(screen.getByText('ADD DAY')).toBeTruthy();
    });

    it('hides the ADD DAY card when there are already 7 sessions', () => {
      const sessions = Array.from({ length: 7 }, (_, i) => mockSession({ id: `s${i}`, day: DAY(i) }));
      renderPlanner({ sessions });
      expect(screen.queryByText('ADD DAY')).toBeNull();
    });

    it('shows the empty state message for a day with no workouts', () => {
      renderPlanner({ sessions: [mockSession({ workouts: [] })] });
      expect(screen.getByText('coach.workouts.no_exercises')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons while loading', () => {
      renderPlanner({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('does not render day cards while loading', () => {
      renderPlanner({ isLoading: true, sessions: [mockSession({ day: 'Monday' })] });
      expect(screen.queryByText('MONDAY')).toBeNull();
    });
  });

  // ── Workout Item ───────────────────────────────────────────────────────────

  describe('Workout Item', () => {
    it('renders the workout name', () => {
      renderPlanner({ sessions: [mockSession({ workouts: [mockWorkout({ name: 'Squat' })] })] });
      expect(screen.getByText('Squat')).toBeTruthy();
    });

    it('renders the technique when present', () => {
      renderPlanner({ sessions: [mockSession({ workouts: [mockWorkout({ technique: 'Slow tempo' })] })] });
      expect(screen.getByText(/Slow tempo/)).toBeTruthy();
    });

    it('does not render a technique line when missing', () => {
      renderPlanner({ sessions: [mockSession({ workouts: [mockWorkout({ technique: '' })] })] });
      expect(screen.queryByText(/coach.workouts.technique/)).toBeNull();
    });

    it('renders workout stats', () => {
      renderPlanner({
        sessions: [mockSession({ workouts: [mockWorkout({ stats: [{ label: 'Sets', val: '4' }, { label: 'Reps', val: '10' }] })] })],
      });
      expect(screen.getByText('SETS')).toBeTruthy();
      expect(screen.getByText('4')).toBeTruthy();
      expect(screen.getByText('REPS')).toBeTruthy();
      expect(screen.getByText('10')).toBeTruthy();
    });

    it('calls onOpenEdit with the workout and session id when edit is clicked', () => {
      const onOpenEdit = vi.fn();
      const workout = mockWorkout({ uid: 'w1' });
      renderPlanner({ sessions: [mockSession({ id: 's1', workouts: [workout] })], onOpenEdit });
      const editIcon = document.querySelector('svg[data-testid="EditIcon"]');
      fireEvent.click(editIcon.closest('button'));
      expect(onOpenEdit).toHaveBeenCalledWith(workout, 's1');
    });
  });

  // ── Day Select ─────────────────────────────────────────────────────────────

  describe('Day Select', () => {
    it('calls onDayChange when a new day is selected', () => {
      const onDayChange = vi.fn();
      renderPlanner({ sessions: [mockSession({ id: 's1', day: 'Monday' })], onDayChange });
      const select = screen.getByText('MONDAY');
      fireEvent.mouseDown(select);
      const listbox = screen.getByRole('listbox');
      fireEvent.click(within(listbox).getByText('TUESDAY'));
      expect(onDayChange).toHaveBeenCalledWith('s1', 'Tuesday');
    });
  });

  // ── Add Day ────────────────────────────────────────────────────────────────

  describe('Add Day', () => {
    it('calls onAddDay when the ADD DAY card is clicked', () => {
      const onAddDay = vi.fn();
      renderPlanner({ sessions: [mockSession()], onAddDay });
      fireEvent.click(screen.getByText('ADD DAY'));
      expect(onAddDay).toHaveBeenCalled();
    });
  });

  // ── Delete Workout Flow ────────────────────────────────────────────────────

  describe('Delete Workout Flow', () => {
    it('opens the confirm modal with the workout name and day', () => {
      renderPlanner({
        sessions: [mockSession({ id: 's1', day: 'Monday', workouts: [mockWorkout({ name: 'Bench Press' })] })],
      });
      // the day header (with its own delete icon) renders before the workout
      // items, so the workout's delete icon is the second DeleteIcon in the DOM.
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcons[1].closest('button'));
      expect(screen.getByText('Remove Exercise')).toBeTruthy();
      expect(screen.getByText(/Remove "Bench Press" from Monday\?/)).toBeTruthy();
    });

    it('calls onDeleteWorkout with the workout and session id when confirmed', async () => {
      const onDeleteWorkout = vi.fn();
      const workout = mockWorkout({ name: 'Bench Press' });
      renderPlanner({
        sessions: [mockSession({ id: 's1', workouts: [workout] })],
        onDeleteWorkout,
      });
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcons[1].closest('button'));
      fireEvent.click(screen.getByText('DELETE'));

      await waitFor(() => {
        expect(onDeleteWorkout).toHaveBeenCalledWith(workout, 's1');
      });
    });

    it('does not call onDeleteWorkout when cancelled', () => {
      const onDeleteWorkout = vi.fn();
      renderPlanner({
        sessions: [mockSession({ workouts: [mockWorkout()] })],
        onDeleteWorkout,
      });
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcons[1].closest('button'));
      fireEvent.click(screen.getByText('CANCEL'));
      expect(onDeleteWorkout).not.toHaveBeenCalled();
    });
  });

  // ── Delete Day Flow ────────────────────────────────────────────────────────

  describe('Delete Day Flow', () => {
    it('opens the confirm modal with the day name and exercise count', () => {
      renderPlanner({
        sessions: [mockSession({ id: 's1', day: 'Monday', workouts: [mockWorkout(), mockWorkout({ uid: 'w2' })] })],
      });
      // there is exactly one DeleteIcon at the day-header level plus one per workout;
      // the day-level delete icon is the first one rendered (header renders before workouts)
      const deleteIcons = document.querySelectorAll('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcons[0].closest('button'));
      expect(screen.getByText('Delete Day')).toBeTruthy();
      expect(screen.getByText(/Delete "Monday" and all 2 exercise\(s\) in it\?/)).toBeTruthy();
    });

    it('calls onDeleteSession with the session id when confirmed', async () => {
      const onDeleteSession = vi.fn();
      renderPlanner({
        sessions: [mockSession({ id: 's1', workouts: [] })],
        onDeleteSession,
      });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      fireEvent.click(screen.getByText('DELETE'));

      await waitFor(() => {
        expect(onDeleteSession).toHaveBeenCalledWith('s1');
      });
    });

    it('does not call onDeleteSession when cancelled', () => {
      const onDeleteSession = vi.fn();
      renderPlanner({
        sessions: [mockSession({ id: 's1', workouts: [] })],
        onDeleteSession,
      });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      fireEvent.click(screen.getByText('CANCEL'));
      expect(onDeleteSession).not.toHaveBeenCalled();
    });
  });

});

// Helper to generate distinct day names for the "7 sessions" test without
// reusing the same day twice.
function DAY(i) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return days[i % days.length];
}
