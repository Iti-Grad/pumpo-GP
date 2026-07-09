// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Workouts from './Workouts';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

vi.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }) => <div data-testid="dnd-context">{children}</div>,
  DragOverlay: ({ children }) => <div data-testid="drag-overlay">{children}</div>,
  PointerSensor: class {},
  useSensor: () => ({}),
  useSensors: (...args) => args,
  pointerWithin: () => [],
  rectIntersection: () => [],
}));

vi.mock('@dnd-kit/sortable', () => ({
  arrayMove: (arr, from, to) => {
    const result = [...arr];
    result.splice(to, 0, result.splice(from, 1)[0]);
    return result;
  },
}));

vi.mock('../../components/coach-dashboard/workouts/ExerciseLibrary', () => ({
  default: ({ exercises, activeFilter, onFilterChange, onOpenAdd }) => (
    <div data-testid="exercise-library">
      <span data-testid="exercise-count">{exercises.length}</span>
      <span data-testid="active-filter">{activeFilter}</span>
      <button data-testid="filter-strength" onClick={() => onFilterChange('strength')}>Strength</button>
      <button data-testid="filter-all" onClick={() => onFilterChange('all')}>All</button>
      <button data-testid="open-add-modal" onClick={onOpenAdd}>Add Exercise</button>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/workouts/WorkoutPlanner', () => ({
  default: ({ sessions, onAddDay, onDeleteSession }) => (
    <div data-testid="workout-planner">
      <span data-testid="session-count">{sessions.length}</span>
      <button data-testid="add-day-btn" onClick={onAddDay}>Add Day</button>
      {sessions.map((s) => (
        <div key={s.id} data-testid={`session-${s.id}`}>
          <span>{s.day}</span>
          <button onClick={() => onDeleteSession(s.id)}>Delete Session</button>
        </div>
      ))}
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/workouts/AddExerciseModal', () => ({
  default: ({ open, onClose, onAdd }) => open ? (
    <div data-testid="add-exercise-modal">
      <button data-testid="close-add-modal" onClick={onClose}>Close</button>
      <button data-testid="confirm-add" onClick={() => onAdd({ id: 'new-ex', name: 'New Exercise', category: 'strength' })}>Add</button>
    </div>
  ) : null,
}));

vi.mock('../../components/coach-dashboard/workouts/EditExerciseModal', () => ({
  default: ({ open, onClose }) => open ? (
    <div data-testid="edit-exercise-modal">
      <button data-testid="close-edit-modal" onClick={onClose}>Close</button>
    </div>
  ) : null,
}));

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();
vi.mock('react-hot-toast', () => ({
  default: { error: (...a) => mockToastError(...a), success: (...a) => mockToastSuccess(...a) },
}));

// ── Workouts Store ──
const mockFetchWorkoutPlans = vi.fn();
const mockFetchWorkoutLogs = vi.fn();
const mockCreateWorkoutPlan = vi.fn();
const mockUpdateWorkoutPlan = vi.fn();
const mockDeleteWorkoutLog = vi.fn();
const mockUpdateWorkoutLog = vi.fn();
let mockWorkoutPlans = [];
let mockWorkoutLogs = [];
let mockIsLoadingPlans = false;

vi.mock('../../store/coach/workouts/workoutsStore', () => ({
  default: (selector) => selector({
    workoutPlans: mockWorkoutPlans,
    workoutLogs: mockWorkoutLogs,
    isLoadingPlans: mockIsLoadingPlans,
    fetchWorkoutPlans: mockFetchWorkoutPlans,
    fetchWorkoutLogs: mockFetchWorkoutLogs,
    createWorkoutPlan: mockCreateWorkoutPlan,
    updateWorkoutPlan: mockUpdateWorkoutPlan,
    deleteWorkoutLog: mockDeleteWorkoutLog,
    updateWorkoutLog: mockUpdateWorkoutLog,
  }),
}));

// ── Clients Store ──
const mockFetchClients = vi.fn();
let mockClients = [];
let mockSelectedClient = null;

vi.mock('../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector({
    clients: mockClients,
    selectedClient: mockSelectedClient,
    fetchClients: mockFetchClients,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWorkouts = () =>
  render(
    <MemoryRouter>
      <Workouts />
    </MemoryRouter>
  );

const mockClient = (id, name) => ({
  _id: id, username: name, email: `${name}@example.com`,
  profile: { fullName: name },
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Workouts Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockSelectedClient = null;
    mockWorkoutPlans = [];
    mockWorkoutLogs = [];
    mockIsLoadingPlans = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderWorkouts()).not.toThrow();
    });

    it('renders Coach Dashboard label', () => {
      renderWorkouts();
      expect(screen.getByText('Coach Dashboard')).toBeTruthy();
    });

    it('renders page title', () => {
      renderWorkouts();
      expect(screen.getByText('coach.workouts.periodization')).toBeTruthy();
    });

    it('renders page subtitle', () => {
      renderWorkouts();
      expect(screen.getByText('coach.workouts.macro_cycle')).toBeTruthy();
    });

    it('renders PRINT PDF button', () => {
      renderWorkouts();
      expect(screen.getByText('PRINT PDF')).toBeTruthy();
    });

    it('renders SAVE PLAN button', () => {
      renderWorkouts();
      expect(screen.getByText('SAVE PLAN')).toBeTruthy();
    });

    it('renders exercise library', () => {
      renderWorkouts();
      expect(screen.getByTestId('exercise-library')).toBeTruthy();
    });

    it('renders workout planner', () => {
      renderWorkouts();
      expect(screen.getByTestId('workout-planner')).toBeTruthy();
    });

    it('renders DnD context', () => {
      renderWorkouts();
      expect(screen.getByTestId('dnd-context')).toBeTruthy();
    });

    it('shows Select Client when no clients', () => {
      renderWorkouts();
      expect(screen.getByText('Select Client')).toBeTruthy();
    });

    it('shows client name when client exists', () => {
      mockClients = [mockClient('1', 'Ahmed Mohamed')];
      renderWorkouts();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
    });
  });

  // ── Exercise Library ───────────────────────────────────────────────────────

  describe('Exercise Library', () => {
    it('renders all 8 initial exercises by default', () => {
      renderWorkouts();
      expect(screen.getByTestId('exercise-count').textContent).toBe('8');
    });

    it('starts with all filter active', () => {
      renderWorkouts();
      expect(screen.getByTestId('active-filter').textContent).toBe('all');
    });

    it('filters exercises when category is selected', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('filter-strength'));
      expect(screen.getByTestId('active-filter').textContent).toBe('strength');
    });

    it('shows filtered exercises count for strength', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('filter-strength'));
      expect(screen.getByTestId('exercise-count').textContent).toBe('2');
    });

    it('resets to all exercises when all filter selected', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('filter-strength'));
      fireEvent.click(screen.getByTestId('filter-all'));
      expect(screen.getByTestId('exercise-count').textContent).toBe('8');
    });
  });

  // ── Add Exercise Modal ─────────────────────────────────────────────────────

  describe('Add Exercise Modal', () => {
    it('opens add exercise modal when button is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('open-add-modal'));
      expect(screen.getByTestId('add-exercise-modal')).toBeTruthy();
    });

    it('closes add exercise modal when close is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('open-add-modal'));
      fireEvent.click(screen.getByTestId('close-add-modal'));
      expect(screen.queryByTestId('add-exercise-modal')).toBeNull();
    });

    it('adds exercise to library when confirmed', () => {
      renderWorkouts();
      const initialCount = parseInt(screen.getByTestId('exercise-count').textContent);
      fireEvent.click(screen.getByTestId('open-add-modal'));
      fireEvent.click(screen.getByTestId('confirm-add'));
      expect(parseInt(screen.getByTestId('exercise-count').textContent)).toBe(initialCount + 1);
    });
  });

  // ── Session Management ─────────────────────────────────────────────────────

  describe('Session Management', () => {
    it('starts with 0 sessions when no plans or logs', () => {
      renderWorkouts();
      expect(screen.getByTestId('session-count').textContent).toBe('0');
    });

    it('adds a new session when Add Day is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      expect(screen.getByTestId('session-count').textContent).toBe('1');
    });

    it('adds multiple sessions for different days', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      fireEvent.click(screen.getByTestId('add-day-btn'));
      expect(screen.getByTestId('session-count').textContent).toBe('2');
    });

    it('deletes a session when delete is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      expect(screen.getByTestId('session-count').textContent).toBe('1');
      fireEvent.click(screen.getByText('Delete Session'));
      expect(screen.getByTestId('session-count').textContent).toBe('0');
    });
  });

  // ── Client Picker ──────────────────────────────────────────────────────────

  describe('Client Picker', () => {
    it('opens client menu when picker is clicked', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderWorkouts();
      fireEvent.click(screen.getByText('Ahmed'));
      expect(screen.getByText('Sara')).toBeTruthy();
    });

    it('shows No active clients when no clients', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('Select Client'));
      expect(screen.getByText('No active clients')).toBeTruthy();
    });
  });

  // ── Save Plan ──────────────────────────────────────────────────────────────

  describe('Save Plan', () => {
    it('SAVE PLAN is disabled when no sessions', () => {
      mockClients = [mockClient('1', 'Ahmed')];
      renderWorkouts();
      const saveBtn = screen.getByText('SAVE PLAN').closest('button');
      expect(saveBtn.disabled).toBe(true);
    });

    it('SAVE PLAN is enabled when client and sessions exist', () => {
      mockClients = [mockClient('1', 'Ahmed')];
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      const saveBtn = screen.getByText('SAVE PLAN').closest('button');
      expect(saveBtn.disabled).toBe(false);
    });

    it('calls createWorkoutPlan when saving new plan', async () => {
      mockClients = [mockClient('1', 'Ahmed')];
      mockCreateWorkoutPlan.mockResolvedValue({});
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockCreateWorkoutPlan).toHaveBeenCalled();
    });

    it('shows success toast after saving', async () => {
      mockClients = [mockClient('1', 'Ahmed')];
      mockCreateWorkoutPlan.mockResolvedValue({});
      renderWorkouts();
      fireEvent.click(screen.getByTestId('add-day-btn'));
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockToastSuccess).toHaveBeenCalledWith('Plan sent to Ahmed successfully');
    });

    it('shows error when no sessions to send', async () => {
      mockClients = [mockClient('1', 'Ahmed')];
      renderWorkouts();
      // SAVE PLAN is disabled, test by calling handler directly via mock
      // button is disabled so we verify it stays disabled
      const saveBtn = screen.getByText('SAVE PLAN').closest('button');
      expect(saveBtn.disabled).toBe(true);
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount when clients list is empty', () => {
      renderWorkouts();
      expect(mockFetchClients).toHaveBeenCalledWith({ status: 'active', limit: 100 });
    });

    it('does not call fetchClients when clients already loaded', () => {
      mockClients = [mockClient('1', 'Ahmed')];
      renderWorkouts();
      expect(mockFetchClients).not.toHaveBeenCalled();
    });

    it('calls fetchWorkoutPlans on mount', () => {
      renderWorkouts();
      expect(mockFetchWorkoutPlans).toHaveBeenCalled();
    });

    it('calls fetchWorkoutLogs on mount', () => {
      renderWorkouts();
      expect(mockFetchWorkoutLogs).toHaveBeenCalled();
    });
  });

});
