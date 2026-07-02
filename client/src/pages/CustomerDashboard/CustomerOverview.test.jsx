// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerOverview from './CustomerOverview';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: 'dark' }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

// ── Overview Selectors ──
const mockFetchProfile = vi.fn();
const mockFetchTodayWorkout = vi.fn();
const mockFetchTodayNutrition = vi.fn();
const mockFetchScores = vi.fn();

let mockProfile = null;
let mockWorkoutLogs = [];
let mockNutritionLogs = [];
let mockScores = [];

let mockIsLoadingProfile = false;
let mockIsLoadingWorkouts = false;
let mockIsLoadingNutrition = false;
let mockIsLoadingScores = false;

vi.mock('../../store/customer/overview/customerOverviewSelectors', () => ({
  useProfile: () => mockProfile,
  useWorkoutLogs: () => mockWorkoutLogs,
  useNutritionLogs: () => mockNutritionLogs,
  useScores: () => mockScores,
  useIsLoadingProfile: () => mockIsLoadingProfile,
  useIsLoadingWorkouts: () => mockIsLoadingWorkouts,
  useIsLoadingNutrition: () => mockIsLoadingNutrition,
  useIsLoadingScores: () => mockIsLoadingScores,
  useFetchProfile: () => mockFetchProfile,
  useFetchTodayWorkout: () => mockFetchTodayWorkout,
  useFetchTodayNutrition: () => mockFetchTodayNutrition,
  useFetchScores: () => mockFetchScores,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderOverview = () =>
  render(
    <MemoryRouter>
      <CustomerOverview />
    </MemoryRouter>
  );

const mockWorkoutLog = (id, overrides = {}) => ({
  _id: id,
  exerciseName: 'Leg Day',
  duration: 45,
  intensity: 'high',
  createdAt: new Date().toISOString(),
  ...overrides,
});

const mockNutritionLog = (id, overrides = {}) => ({
  _id: id,
  mealName: 'Chicken & Rice',
  totalCalories: 500,
  protein: 40,
  carbs: 60,
  fats: 10,
  createdAt: new Date().toISOString(),
  ...overrides,
});

const mockScore = (overrides = {}) => ({
  adherenceScore: 85,
  feedback: 'Great consistency this week',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerOverview Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockProfile = null;
    mockWorkoutLogs = [];
    mockNutritionLogs = [];
    mockScores = [];
    mockIsLoadingProfile = false;
    mockIsLoadingWorkouts = false;
    mockIsLoadingNutrition = false;
    mockIsLoadingScores = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderOverview()).not.toThrow();
    });

    it('renders COMMAND_CENTER title', () => {
      renderOverview();
      expect(screen.getByText('COMMAND_CENTER')).toBeTruthy();
    });

    it('renders Scheduled Today section', () => {
      renderOverview();
      expect(screen.getByText('Scheduled Today')).toBeTruthy();
    });

    it('renders Fuel Status section', () => {
      renderOverview();
      expect(screen.getByText('Fuel Status')).toBeTruthy();
    });

    it('renders Coach Message section', () => {
      renderOverview();
      expect(screen.getByText('Coach Message')).toBeTruthy();
    });

    it('renders Recent Flow section', () => {
      renderOverview();
      expect(screen.getByText('Recent Flow')).toBeTruthy();
    });
  });

  // ── Header & Greeting ─────────────────────────────────────────────────────

  describe('Header & Greeting', () => {
    it('shows skeleton title while loading profile', () => {
      mockIsLoadingProfile = true;
      renderOverview();
      expect(screen.queryByText('COMMAND_CENTER')).toBeNull();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('shows loading placeholder subtitle while loading profile', () => {
      mockIsLoadingProfile = true;
      renderOverview();
      expect(screen.getByText('...')).toBeTruthy();
    });

    it('defaults to "Athlete" when no profile name is available', () => {
      renderOverview();
      expect(screen.getByText('Good to see you, Athlete. Ready to break your limits?')).toBeTruthy();
    });

    it('greets the user with their first name from profile', () => {
      mockProfile = { fullName: 'John Doe' };
      renderOverview();
      expect(screen.getByText('Good to see you, John. Ready to break your limits?')).toBeTruthy();
    });
  });

  // ── Today's Workout ────────────────────────────────────────────────────────

  describe("Today's Workout", () => {
    it('shows skeleton when loading workouts', () => {
      mockIsLoadingWorkouts = true;
      renderOverview();
      expect(screen.queryByText('Scheduled Today')).toBeNull();
    });

    it('shows "No workout logged today" when there are no workout logs', () => {
      renderOverview();
      expect(screen.getByText('No workout logged today')).toBeTruthy();
    });

    it('renders the workout exercise name when a log exists', () => {
      mockWorkoutLogs = [mockWorkoutLog('1', { exerciseName: 'Push Day' })];
      renderOverview();
      // may also appear in Recent Flow since it derives from the same log
      expect(screen.getAllByText('Push Day').length).toBeGreaterThan(0);
    });

    it('renders duration chip when duration is present', () => {
      mockWorkoutLogs = [mockWorkoutLog('1', { duration: 60 })];
      renderOverview();
      expect(screen.getByText('60 MIN')).toBeTruthy();
    });

    it('renders intensity chip when intensity is present', () => {
      mockWorkoutLogs = [mockWorkoutLog('1', { intensity: 'moderate' })];
      renderOverview();
      expect(screen.getByText('MODERATE')).toBeTruthy();
    });

    it('does not render duration chip when duration is missing', () => {
      mockWorkoutLogs = [mockWorkoutLog('1', { duration: undefined })];
      renderOverview();
      expect(screen.queryByText(/MIN$/)).toBeNull();
    });
  });

  // ── Fuel Status ────────────────────────────────────────────────────────────

  describe('Fuel Status', () => {
    it('shows skeleton when loading nutrition', () => {
      mockIsLoadingNutrition = true;
      renderOverview();
      expect(screen.queryByText('Fuel Status')).toBeNull();
    });

    it('shows default calorie goal of 2500 kcal when no nutrition log exists', () => {
      renderOverview();
      expect(screen.getByText('DAILY GOAL — 2500 KCAL')).toBeTruthy();
    });

    it('shows the calorie goal from today nutrition log', () => {
      mockNutritionLogs = [mockNutritionLog('1', { targetCalories: 2200 })];
      renderOverview();
      expect(screen.getByText('DAILY GOAL — 2200 KCAL')).toBeTruthy();
    });

    it('renders macro labels', () => {
      renderOverview();
      expect(screen.getByText('Protein')).toBeTruthy();
      expect(screen.getByText('Carbs')).toBeTruthy();
      expect(screen.getByText('Fats')).toBeTruthy();
    });

    it('renders macro current/goal values', () => {
      mockNutritionLogs = [mockNutritionLog('1', { protein: 50, targetProtein: 180 })];
      renderOverview();
      expect(screen.getByText('50g / 180g')).toBeTruthy();
    });
  });

  // ── Coach Message ──────────────────────────────────────────────────────────

  describe('Coach Message', () => {
    it('renders the mock coach message text', () => {
      renderOverview();
      expect(screen.getByText('"Stay consistent this week. Focus on form over weight."')).toBeTruthy();
    });

    it('renders the coach name', () => {
      renderOverview();
      expect(screen.getByText('— Coach Sara')).toBeTruthy();
    });
  });

  // ── Recent Flow ────────────────────────────────────────────────────────────

  describe('Recent Flow', () => {
    it('shows skeleton when loading workouts or nutrition', () => {
      mockIsLoadingWorkouts = true;
      renderOverview();
      expect(screen.queryByText('Recent Flow')).toBeNull();
    });

    it('shows "No recent activity" when there are no logs', () => {
      renderOverview();
      expect(screen.getByText('No recent activity')).toBeTruthy();
    });

    it('renders recent workout entries', () => {
      mockWorkoutLogs = [mockWorkoutLog('1', { exerciseName: 'Pull Day' })];
      renderOverview();
      // may also appear in Scheduled Today since it derives from the same log
      expect(screen.getAllByText('Pull Day').length).toBeGreaterThan(0);
    });

    it('renders recent nutrition entries', () => {
      mockNutritionLogs = [mockNutritionLog('1', { mealName: 'Protein Shake' })];
      renderOverview();
      expect(screen.getByText('Protein Shake')).toBeTruthy();
    });

    it('limits recent flow to a maximum of 3 items', () => {
      mockWorkoutLogs = [
        mockWorkoutLog('1', { exerciseName: 'Workout 1' }),
        mockWorkoutLog('2', { exerciseName: 'Workout 2' }),
        mockWorkoutLog('3', { exerciseName: 'Workout 3' }),
      ];
      mockNutritionLogs = [mockNutritionLog('4', { mealName: 'Meal 1' })];
      renderOverview();
      // only first 2 workouts + first 1 meal should show in Recent Flow (slice(0,3)).
      // "Workout 1" also appears in Scheduled Today since it's the first/today workout log.
      expect(screen.getAllByText('Workout 1').length).toBe(2);
      expect(screen.getAllByText('Workout 2').length).toBe(1);
      expect(screen.queryByText('Workout 3')).toBeNull();
    });
  });

  // ── Latest Score ───────────────────────────────────────────────────────────

  describe('Latest Score', () => {
    it('does not render Latest Performance Score section when there are no scores', () => {
      renderOverview();
      expect(screen.queryByText('Latest Performance Score')).toBeNull();
    });

    it('does not render Latest Performance Score section while loading scores', () => {
      mockScores = [mockScore()];
      mockIsLoadingScores = true;
      renderOverview();
      expect(screen.queryByText('Latest Performance Score')).toBeNull();
    });

    it('renders Latest Performance Score section when a score exists', () => {
      mockScores = [mockScore()];
      renderOverview();
      expect(screen.getByText('Latest Performance Score')).toBeTruthy();
    });

    it('renders the adherence score', () => {
      mockScores = [mockScore({ adherenceScore: 92 })];
      renderOverview();
      expect(screen.getByText('92')).toBeTruthy();
      expect(screen.getByText('/100')).toBeTruthy();
    });

    it('renders the feedback text', () => {
      mockScores = [mockScore({ feedback: 'Keep pushing forward' })];
      renderOverview();
      expect(screen.getByText('"Keep pushing forward"')).toBeTruthy();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchProfile on mount', () => {
      renderOverview();
      expect(mockFetchProfile).toHaveBeenCalled();
    });

    it('calls fetchTodayWorkout on mount', () => {
      renderOverview();
      expect(mockFetchTodayWorkout).toHaveBeenCalled();
    });

    it('calls fetchTodayNutrition on mount', () => {
      renderOverview();
      expect(mockFetchTodayNutrition).toHaveBeenCalled();
    });

    it('calls fetchScores on mount', () => {
      renderOverview();
      expect(mockFetchScores).toHaveBeenCalled();
    });

    it('calls each fetch only once', () => {
      renderOverview();
      expect(mockFetchProfile).toHaveBeenCalledTimes(1);
      expect(mockFetchTodayWorkout).toHaveBeenCalledTimes(1);
      expect(mockFetchTodayNutrition).toHaveBeenCalledTimes(1);
      expect(mockFetchScores).toHaveBeenCalledTimes(1);
    });
  });

});
