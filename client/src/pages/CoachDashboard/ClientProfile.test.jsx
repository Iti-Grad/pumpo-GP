// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ClientProfile from './ClientProfile';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
  FONT: 'Inter',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

// ── Stores ──
const mockFetchClients = vi.fn();
const mockFetchClientProgress = vi.fn();
let mockClients = [];
let mockClientProgress = [];
let mockIsLoadingClients = false;

vi.mock('../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector({
    clients: mockClients,
    isLoadingClients: mockIsLoadingClients,
    fetchClients: mockFetchClients,
    clientProgress: mockClientProgress,
    fetchClientProgress: mockFetchClientProgress,
  }),
}));

const mockFetchScores = vi.fn();
let mockScores = [];
vi.mock('../../store/coach/checkins/checkinsStore', () => ({
  default: (selector) => selector({
    scores: mockScores,
    fetchScores: mockFetchScores,
  }),
}));

const mockFetchWorkoutLogs = vi.fn();
const mockFetchWorkoutPlans = vi.fn();
let mockWorkoutLogs = [];
let mockWorkoutPlans = [];
vi.mock('../../store/coach/workouts/workoutsStore', () => ({
  default: (selector) => selector({
    workoutLogs: mockWorkoutLogs,
    workoutPlans: mockWorkoutPlans,
    isLoadingLogs: false,
    isLoadingPlans: false,
    fetchWorkoutLogs: mockFetchWorkoutLogs,
    fetchWorkoutPlans: mockFetchWorkoutPlans,
  }),
}));

const mockFetchNutritionLogs = vi.fn();
const mockFetchNutritionPlans = vi.fn();
let mockNutritionLogs = [];
let mockNutritionPlans = [];
vi.mock('../../store/coach/nutrition/nutritionStore', () => ({
  default: (selector) => selector({
    nutritionLogs: mockNutritionLogs,
    nutritionPlans: mockNutritionPlans,
    isLoadingLogs: false,
    isLoadingPlans: false,
    fetchNutritionLogs: mockFetchNutritionLogs,
    fetchNutritionPlans: mockFetchNutritionPlans,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderClientProfile = (id = 'client-1') =>
  render(
    <MemoryRouter initialEntries={[`/coach/dashboard/clients/${id}`]}>
      <Routes>
        <Route path="/coach/dashboard/clients/:id" element={<ClientProfile />} />
      </Routes>
    </MemoryRouter>
  );

const mockClient = {
  _id: 'client-1',
  username: 'ahmed',
  email: 'ahmed@example.com',
  isRestricted: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  profile: {
    fullName: 'Ahmed Mohamed',
    height: 180,
    weight: 75,
    age: 25,
    activityLevel: 'Moderate',
    fitnessGoal: 'Fat Loss',
    phoneNumber: '+20 100 000 0000',
  },
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientProfile Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockClientProgress = [];
    mockScores = [];
    mockWorkoutLogs = [];
    mockWorkoutPlans = [];
    mockNutritionLogs = [];
    mockNutritionPlans = [];
    mockIsLoadingClients = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering - Basic ──────────────────────────────────────────────────────

  describe('Rendering - Basic', () => {
    it('renders without crashing', () => {
      expect(() => renderClientProfile()).not.toThrow();
    });

    it('renders back button', () => {
      renderClientProfile();
      expect(screen.getByText('BACK TO CLIENTS')).toBeTruthy();
    });

    it('renders check-ins button', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(screen.getByText('CHECK-INS')).toBeTruthy();
    });
  });

  // ── Rendering - With Client Data ───────────────────────────────────────────

  describe('Rendering - With Client Data', () => {
    beforeEach(() => {
      mockClients = [mockClient];
    });

    it('renders client full name', () => {
      renderClientProfile();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
    });

    it('renders client email', () => {
      renderClientProfile();
      expect(screen.getByText('ahmed@example.com')).toBeTruthy();
    });

    it('renders client phone number', () => {
      renderClientProfile();
      expect(screen.getByText('+20 100 000 0000')).toBeTruthy();
    });

    it('renders ACTIVE chip for non-restricted client', () => {
      renderClientProfile();
      expect(screen.getByText('ACTIVE')).toBeTruthy();
    });

    it('renders INACTIVE chip for restricted client', () => {
      mockClients = [{ ...mockClient, isRestricted: true }];
      renderClientProfile();
      expect(screen.getByText('INACTIVE')).toBeTruthy();
    });

    it('renders client avatar initials', () => {
      renderClientProfile();
      expect(screen.getByText('AM')).toBeTruthy();
    });

    it('renders goals section', () => {
      renderClientProfile();
      expect(screen.getByText('Goals & Profile')).toBeTruthy();
    });

    it('renders fitness goal chip', () => {
      renderClientProfile();
      expect(screen.getByText('Fat Loss')).toBeTruthy();
    });

    it('renders body stats height', () => {
      renderClientProfile();
      expect(screen.getByText('180 cm')).toBeTruthy();
    });

    it('renders body stats weight', () => {
      renderClientProfile();
      expect(screen.getByText('75 kg')).toBeTruthy();
    });

    it('renders body stats age', () => {
      renderClientProfile();
      expect(screen.getByText('25')).toBeTruthy();
    });
  });

  // ── Rendering - No Client Found ────────────────────────────────────────────

  describe('Rendering - No Client Found', () => {
    it('renders default text when client not found', () => {
      mockClients = [];
      renderClientProfile();
      expect(screen.getByText('Client Profile')).toBeTruthy();
    });
  });

  // ── Rendering - Empty States ───────────────────────────────────────────────

  describe('Rendering - Empty States', () => {
    beforeEach(() => {
      mockClients = [mockClient];
    });

    it('shows empty state for workout logs', () => {
      renderClientProfile();
      expect(screen.getByText('No workout logs found')).toBeTruthy();
    });

    it('shows empty state for workout plans', () => {
      renderClientProfile();
      expect(screen.getByText('No workout plans assigned')).toBeTruthy();
    });

    it('shows empty state for nutrition plans', () => {
      renderClientProfile();
      expect(screen.getByText('No nutrition plans assigned')).toBeTruthy();
    });

    it('shows empty state for nutrition logs', () => {
      renderClientProfile();
      expect(screen.getByText('No nutrition logs found')).toBeTruthy();
    });

    it('shows no goal set when no goal defined', () => {
      mockClients = [{ ...mockClient, profile: { ...mockClient.profile, fitnessGoal: null } }];
      renderClientProfile();
      expect(screen.getByText('No goal set')).toBeTruthy();
    });
  });

  // ── Stats Row ──────────────────────────────────────────────────────────────

  describe('Stats Row', () => {
    beforeEach(() => {
      mockClients = [mockClient];
    });

    it('renders Workout Sessions stat', () => {
      renderClientProfile();
      expect(screen.getByText('Workout Sessions')).toBeTruthy();
    });

    it('renders Workout Adherence stat', () => {
      renderClientProfile();
      expect(screen.getByText('Workout Adherence')).toBeTruthy();
    });

    it('renders Nutrition Adherence stat', () => {
      renderClientProfile();
      expect(screen.getByText('Nutrition Adherence')).toBeTruthy();
    });

    it('renders Avg Weight stat', () => {
      renderClientProfile();
      expect(screen.getByText('Avg Weight')).toBeTruthy();
    });

    it('shows — when no workout logs', () => {
      renderClientProfile();
      const dashElements = screen.getAllByText('—');
      expect(dashElements.length).toBeGreaterThan(0);
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount when clients list is empty', () => {
      renderClientProfile();
      expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 50 });
    });

    it('does not call fetchClients when clients already loaded', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchClients).not.toHaveBeenCalled();
    });

    it('calls fetchScores with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchScores).toHaveBeenCalledWith('client-1');
    });

    it('calls fetchClientProgress with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchClientProgress).toHaveBeenCalledWith('client-1', 'weekly');
    });

    it('calls fetchWorkoutLogs with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchWorkoutLogs).toHaveBeenCalledWith({ userId: 'client-1', page: 1, limit: 10 });
    });

    it('calls fetchWorkoutPlans with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchWorkoutPlans).toHaveBeenCalledWith({ userId: 'client-1', page: 1, limit: 10 });
    });

    it('calls fetchNutritionLogs with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchNutritionLogs).toHaveBeenCalledWith({ userId: 'client-1', page: 1, limit: 5 });
    });

    it('calls fetchNutritionPlans with client id', () => {
      mockClients = [mockClient];
      renderClientProfile();
      expect(mockFetchNutritionPlans).toHaveBeenCalledWith({ userId: 'client-1', page: 1, limit: 10 });
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('navigates back to clients list when back button clicked', () => {
      renderClientProfile();
      fireEvent.click(screen.getByText('BACK TO CLIENTS'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/clients');
    });

    it('navigates to check-ins when CHECK-INS button clicked', () => {
      mockClients = [mockClient];
      renderClientProfile();
      fireEvent.click(screen.getByText('CHECK-INS'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/check-ins');
    });
  });

});
