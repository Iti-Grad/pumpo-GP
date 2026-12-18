// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerWorkouts from './CustomerWorkouts';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: 'dark' }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
  FONT: '"Barlow Condensed", "Cairo", sans-serif',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Workouts Selectors ──
const mockFetchWorkoutLogs = vi.fn();
const mockFetchWorkoutPlan = vi.fn();
const mockCreateWorkoutLog = vi.fn();
const mockDeleteWorkoutLog = vi.fn();

let mockWorkoutLogs = [];
let mockWorkoutPlan = null;
let mockIsLoading = false;
let mockIsLoadingPlan = false;

vi.mock('../../store/customer/workouts/customerWorkoutsSelectors', () => ({
  useCustomerWorkoutLogs: () => mockWorkoutLogs,
  useCustomerWorkoutPlan: () => mockWorkoutPlan,
  useIsLoadingCustomerWorkouts: () => mockIsLoading,
  useIsLoadingCustomerPlan: () => mockIsLoadingPlan,
  useFetchWorkoutLogs: () => mockFetchWorkoutLogs,
  useFetchWorkoutPlan: () => mockFetchWorkoutPlan,
  useCreateWorkoutLog: () => mockCreateWorkoutLog,
  useDeleteWorkoutLog: () => mockDeleteWorkoutLog,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderWorkouts = () =>
  render(
    <MemoryRouter>
      <CustomerWorkouts />
    </MemoryRouter>
  );

const mockLog = (id, overrides = {}) => ({
  _id: id,
  date: new Date().toISOString(),
  status: 'pending',
  exercises: [{ exerciseName: 'Bench Press', sets: 3, reps: 10, weight: 60 }],
  ...overrides,
});

const mockPlan = (overrides = {}) => ({
  title: 'Strength Block',
  status: 'active',
  description: 'Focus on compound lifts',
  exercises: [{ exerciseName: 'Squat', sets: 4, reps: 8, targetWeight: 100 }],
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerWorkouts Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockWorkoutLogs = [];
    mockWorkoutPlan = null;
    mockIsLoading = false;
    mockIsLoadingPlan = false;
    mockCreateWorkoutLog.mockReset();
    mockDeleteWorkoutLog.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderWorkouts()).not.toThrow();
    });

    it('renders WORKOUT HUB title', () => {
      renderWorkouts();
      expect(screen.getByText('WORKOUT HUB')).toBeTruthy();
    });

    it('renders subtitle', () => {
      renderWorkouts();
      expect(screen.getByText('Your plan + personal session log')).toBeTruthy();
    });

    it('renders LOG SESSION button', () => {
      renderWorkouts();
      expect(screen.getByText('LOG SESSION')).toBeTruthy();
    });

    it('renders Weekly Plan section label', () => {
      renderWorkouts();
      expect(screen.getByText('Weekly Plan — By Your Coach')).toBeTruthy();
    });

    it('renders My Session Logs section', () => {
      renderWorkouts();
      expect(screen.getByText('My Session Logs')).toBeTruthy();
    });
  });

  // ── Loading States ─────────────────────────────────────────────────────────

  describe('Loading States', () => {
    it('shows skeleton when loading the plan', () => {
      mockIsLoadingPlan = true;
      renderWorkouts();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides the plan section while loading the plan', () => {
      mockIsLoadingPlan = true;
      renderWorkouts();
      expect(screen.queryByText('Weekly Plan — By Your Coach')).toBeNull();
    });

    it('shows skeletons in session logs while loading', () => {
      mockIsLoading = true;
      renderWorkouts();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  // ── Coach Plan ─────────────────────────────────────────────────────────────

  describe('Coach Plan', () => {
    it('shows "No plan assigned yet" when there is no plan', () => {
      renderWorkouts();
      expect(screen.getByText('No plan assigned yet')).toBeTruthy();
    });

    it('renders the plan title and status when a plan exists', () => {
      mockWorkoutPlan = mockPlan();
      renderWorkouts();
      expect(screen.getByText('Strength Block')).toBeTruthy();
      expect(screen.getByText('ACTIVE')).toBeTruthy();
    });

    it('renders the plan description when present', () => {
      mockWorkoutPlan = mockPlan({ description: 'Focus on compound lifts' });
      renderWorkouts();
      expect(screen.getByText('Focus on compound lifts')).toBeTruthy();
    });

    it('renders plan exercises', () => {
      mockWorkoutPlan = mockPlan({ exercises: [{ exerciseName: 'Deadlift', sets: 5, reps: 5, targetWeight: 120 }] });
      renderWorkouts();
      expect(screen.getByText('Deadlift')).toBeTruthy();
      expect(screen.getByText('5 sets')).toBeTruthy();
      expect(screen.getByText('5 reps')).toBeTruthy();
      expect(screen.getByText('120kg')).toBeTruthy();
    });
  });

  // ── Session Logs List ──────────────────────────────────────────────────────

  describe('Session Logs List', () => {
    it('shows "No sessions logged yet" when there are no logs', () => {
      renderWorkouts();
      expect(screen.getByText('No sessions logged yet')).toBeTruthy();
    });

    it('shows LOG YOUR FIRST SESSION button when empty', () => {
      renderWorkouts();
      expect(screen.getByText('LOG YOUR FIRST SESSION')).toBeTruthy();
    });

    it('renders a session log entry with its first exercise name', () => {
      mockWorkoutLogs = [mockLog('1', { exercises: [{ exerciseName: 'Pull Ups', sets: 3, reps: 12 }] })];
      renderWorkouts();
      expect(screen.getAllByText('Pull Ups').length).toBeGreaterThan(0);
    });

    it('shows "+N more" when a session has multiple exercises', () => {
      mockWorkoutLogs = [mockLog('1', { exercises: [
        { exerciseName: 'Pull Ups' },
        { exerciseName: 'Push Ups' },
        { exerciseName: 'Rows' },
      ] })];
      renderWorkouts();
      expect(screen.getByText('+2 more')).toBeTruthy();
    });

    it('shows PENDING status chip by default', () => {
      mockWorkoutLogs = [mockLog('1', { status: 'pending' })];
      renderWorkouts();
      expect(screen.getByText('PENDING')).toBeTruthy();
    });

    it('shows REVIEWED status chip when reviewed', () => {
      mockWorkoutLogs = [mockLog('1', { status: 'reviewed' })];
      renderWorkouts();
      expect(screen.getByText('REVIEWED')).toBeTruthy();
    });

    it('renders overall notes when present', () => {
      mockWorkoutLogs = [mockLog('1', { overallNotes: 'Felt strong today' })];
      renderWorkouts();
      expect(screen.getByText('"Felt strong today"')).toBeTruthy();
    });
  });

  // ── Log Session Modal ─────────────────────────────────────────────────────

  describe('Log Session Modal', () => {
    it('opens modal when LOG SESSION is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      expect(screen.getByText('Log Session')).toBeTruthy();
    });

    it('closes modal when CANCEL is clicked', async () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      expect(screen.getByText('Log Session')).toBeTruthy();
      fireEvent.click(screen.getByText('CANCEL'));
      await waitFor(() => {
        expect(screen.queryByText('Log Session')).toBeNull();
      });
    });

    it('renders one exercise block by default', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      expect(screen.getByText('Exercise 1')).toBeTruthy();
      expect(screen.queryByText('Exercise 2')).toBeNull();
    });

    it('adds another exercise block when ADD ANOTHER EXERCISE is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.click(screen.getByText('ADD ANOTHER EXERCISE'));
      expect(screen.getByText('Exercise 1')).toBeTruthy();
      expect(screen.getByText('Exercise 2')).toBeTruthy();
    });

    it('shows an error toast when saving with no exercise name filled in', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.click(screen.getByText('SAVE SESSION'));
      expect(toast.error).toHaveBeenCalledWith('Add at least one exercise');
      expect(mockCreateWorkoutLog).not.toHaveBeenCalled();
    });

    it('calls createWorkoutLog with valid exercise data', async () => {
      mockCreateWorkoutLog.mockResolvedValueOnce({});
      mockFetchWorkoutLogs.mockResolvedValueOnce({});
      renderWorkouts();

      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.change(screen.getByLabelText('Exercise Name *'), { target: { value: 'Overhead Press' } });
      fireEvent.change(screen.getByLabelText('Sets'), { target: { value: '4' } });
      fireEvent.change(screen.getByLabelText('Reps'), { target: { value: '8' } });
      fireEvent.click(screen.getByText('SAVE SESSION'));

      await waitFor(() => {
        expect(mockCreateWorkoutLog).toHaveBeenCalledWith(
          expect.objectContaining({
            exercises: [
              expect.objectContaining({ exerciseName: 'Overhead Press', sets: 4, reps: 8 }),
            ],
          })
        );
      });
    });

    it('shows success toast and closes modal after saving', async () => {
      mockCreateWorkoutLog.mockResolvedValueOnce({});
      mockFetchWorkoutLogs.mockResolvedValueOnce({});
      renderWorkouts();

      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.change(screen.getByLabelText('Exercise Name *'), { target: { value: 'Overhead Press' } });
      fireEvent.click(screen.getByText('SAVE SESSION'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Session logged successfully');
        expect(screen.queryByText('Log Session')).toBeNull();
      });
    });

    it('shows error toast when createWorkoutLog rejects', async () => {
      mockCreateWorkoutLog.mockRejectedValueOnce(new Error('Server error'));
      renderWorkouts();

      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.change(screen.getByLabelText('Exercise Name *'), { target: { value: 'Overhead Press' } });
      fireEvent.click(screen.getByText('SAVE SESSION'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Server error');
      });
    });

    it('removes an exercise block when its close icon is clicked', () => {
      renderWorkouts();
      fireEvent.click(screen.getByText('LOG SESSION'));
      fireEvent.click(screen.getByText('ADD ANOTHER EXERCISE'));
      expect(screen.getByText('Exercise 2')).toBeTruthy();

      // remove icons only render when there is more than one exercise;
      // find the close icon belonging to an exercise block
      const closeIcons = document.querySelectorAll('svg[data-testid="CloseIcon"]');
      // the last CloseIcon in the exercise blocks belongs to exercise 2's remove button
      const removeButton = closeIcons[closeIcons.length - 2]?.closest('button');
      fireEvent.click(removeButton);

      expect(screen.queryByText('Exercise 2')).toBeNull();
    });
  });

  // ── Delete Session ─────────────────────────────────────────────────────────

  describe('Delete Session', () => {
    it('calls deleteWorkoutLog with the correct id when delete icon is clicked', async () => {
      mockDeleteWorkoutLog.mockResolvedValueOnce({});
      mockWorkoutLogs = [mockLog('session-1')];
      renderWorkouts();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteWorkoutLog).toHaveBeenCalledWith('session-1');
      });
    });

    it('shows success toast after deleting a session', async () => {
      mockDeleteWorkoutLog.mockResolvedValueOnce({});
      mockWorkoutLogs = [mockLog('session-1')];
      renderWorkouts();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Session deleted');
      });
    });

    it('shows error toast when deleteWorkoutLog rejects', async () => {
      mockDeleteWorkoutLog.mockRejectedValueOnce(new Error('Could not delete session'));
      mockWorkoutLogs = [mockLog('session-1')];
      renderWorkouts();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Could not delete session');
      });
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchWorkoutLogs on mount', () => {
      renderWorkouts();
      expect(mockFetchWorkoutLogs).toHaveBeenCalled();
    });

    it('calls fetchWorkoutPlan on mount', () => {
      renderWorkouts();
      expect(mockFetchWorkoutPlan).toHaveBeenCalled();
    });

    it('calls each fetch only once', () => {
      renderWorkouts();
      expect(mockFetchWorkoutLogs).toHaveBeenCalledTimes(1);
      expect(mockFetchWorkoutPlan).toHaveBeenCalledTimes(1);
    });
  });

});
