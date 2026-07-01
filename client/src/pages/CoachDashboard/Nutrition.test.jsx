// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Nutrition from './Nutrition';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

vi.mock('../../components/coach-dashboard/nutrition/MacroPanel', () => ({
  default: ({ targets, onUpdateTarget }) => (
    <div data-testid="macro-panel">
      <span data-testid="calories-target">{targets.calories}</span>
      <button onClick={() => onUpdateTarget('calories', '3000')}>Update Calories</button>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/nutrition/MealBuilder', () => ({
  default: ({ meals, onAddMeal, onDeleteMeal, onUpdateMeal }) => (
    <div data-testid="meal-builder">
      {meals.map((m, i) => (
        <div key={i} data-testid={`meal-${i}`}>
          <span>{m.name}</span>
          <button onClick={() => onDeleteMeal(i)}>Delete Meal</button>
          <button onClick={() => onUpdateMeal(i, 'name', 'Updated Meal')}>Update Meal</button>
        </div>
      ))}
      <button data-testid="add-meal-btn" onClick={onAddMeal}>Add Meal</button>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/nutrition/NutritionalNotes', () => ({
  default: ({ notes, onUpdateNotes }) => (
    <div data-testid="nutritional-notes">
      <input
        data-testid="metabolic-input"
        value={notes.metabolicStrategy}
        onChange={(e) => onUpdateNotes('metabolicStrategy', e.target.value)}
      />
    </div>
  ),
}));

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();
vi.mock('react-hot-toast', () => ({
  default: { error: (...a) => mockToastError(...a), success: (...a) => mockToastSuccess(...a) },
}));

// ── Nutrition Store ──
const mockFetchNutritionPlans = vi.fn();
const mockFetchNutritionLogs = vi.fn();
const mockCreateNutritionPlan = vi.fn();
const mockUpdateNutritionPlan = vi.fn();
let mockNutritionPlans = [];
let mockNutritionLogs = [];
let mockIsLoadingPlans = false;
let mockIsLoadingLogs = false;

vi.mock('../../store/coach/nutrition/nutritionStore', () => ({
  default: (selector) => selector({
    nutritionPlans: mockNutritionPlans,
    nutritionLogs: mockNutritionLogs,
    isLoadingPlans: mockIsLoadingPlans,
    isLoadingLogs: mockIsLoadingLogs,
    fetchNutritionPlans: mockFetchNutritionPlans,
    fetchNutritionLogs: mockFetchNutritionLogs,
    createNutritionPlan: mockCreateNutritionPlan,
    updateNutritionPlan: mockUpdateNutritionPlan,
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

const renderNutrition = () =>
  render(
    <MemoryRouter>
      <Nutrition />
    </MemoryRouter>
  );

const mockClient = (id = '1', name = 'Ahmed Mohamed') => ({
  _id: id,
  username: 'ahmed',
  email: 'ahmed@example.com',
  profile: { fullName: name },
});

const mockPlan = (id = 'plan-1') => ({
  _id: id,
  title: 'Ahmed Plan',
  targetCalories: 2850,
  targetProtein: 220,
  targetCarbs: 310,
  targetFats: 80,
  targetWater: 3,
  meals: [],
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Nutrition Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockSelectedClient = null;
    mockNutritionPlans = [];
    mockNutritionLogs = [];
    mockIsLoadingPlans = false;
    mockIsLoadingLogs = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderNutrition()).not.toThrow();
    });

    it('renders Coach Dashboard label', () => {
      renderNutrition();
      expect(screen.getByText('Coach Dashboard')).toBeTruthy();
    });

    it('renders page title', () => {
      renderNutrition();
      expect(screen.getByText('coach.nutrition.meal_plan_structure')).toBeTruthy();
    });

    it('renders subtitle when no active plan', () => {
      renderNutrition();
      expect(screen.getByText('coach.nutrition.defining_physiological_demand')).toBeTruthy();
    });

    it('renders plan title as subtitle when plan exists', () => {
      mockClients = [mockClient()];
      mockNutritionPlans = [mockPlan()];
      renderNutrition();
      expect(screen.getByText('Ahmed Plan')).toBeTruthy();
    });

    it('renders PRINT PDF button', () => {
      renderNutrition();
      expect(screen.getByText('PRINT PDF')).toBeTruthy();
    });

    it('renders SAVE PLAN button', () => {
      renderNutrition();
      expect(screen.getByText('SAVE PLAN')).toBeTruthy();
    });

    it('renders macro panel', () => {
      renderNutrition();
      expect(screen.getByTestId('macro-panel')).toBeTruthy();
    });

    it('renders meal builder', () => {
      renderNutrition();
      expect(screen.getByTestId('meal-builder')).toBeTruthy();
    });

    it('renders nutritional notes', () => {
      renderNutrition();
      expect(screen.getByTestId('nutritional-notes')).toBeTruthy();
    });

    it('shows Select Client when no clients', () => {
      renderNutrition();
      expect(screen.getByText('Select Client')).toBeTruthy();
    });

    it('shows client name in picker when client exists', () => {
      mockClients = [mockClient()];
      renderNutrition();
      expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
    });
  });

  // ── Default Meals ──────────────────────────────────────────────────────────

  describe('Default Meals', () => {
    it('renders fallback meals when no plan exists', () => {
      renderNutrition();
      expect(screen.getByText('Early Morning Wake-up')).toBeTruthy();
    });

    it('renders 3 fallback meals by default', () => {
      renderNutrition();
      expect(screen.getByTestId('meal-0')).toBeTruthy();
      expect(screen.getByTestId('meal-1')).toBeTruthy();
      expect(screen.getByTestId('meal-2')).toBeTruthy();
    });
  });

  // ── Macro Targets ──────────────────────────────────────────────────────────

  describe('Macro Targets', () => {
    it('shows default calories target', () => {
      renderNutrition();
      expect(screen.getByTestId('calories-target').textContent).toBe('2850');
    });

    it('updates calories target when changed', () => {
      renderNutrition();
      fireEvent.click(screen.getByText('Update Calories'));
      expect(screen.getByTestId('calories-target').textContent).toBe('3000');
    });

    it('shows plan calories when plan exists', () => {
      mockClients = [mockClient()];
      mockNutritionPlans = [{ ...mockPlan(), targetCalories: 3200 }];
      renderNutrition();
      expect(screen.getByTestId('calories-target').textContent).toBe('3200');
    });
  });

  // ── Meal Operations ────────────────────────────────────────────────────────

  describe('Meal Operations', () => {
    it('adds a new meal when Add Meal is clicked', () => {
      renderNutrition();
      const initialMeals = screen.getAllByTestId(/^meal-\d+$/);
      fireEvent.click(screen.getByTestId('add-meal-btn'));
      const newMeals = screen.getAllByTestId(/^meal-\d+$/);
      expect(newMeals.length).toBe(initialMeals.length + 1);
    });

    it('new meal is named "New Meal"', () => {
      renderNutrition();
      fireEvent.click(screen.getByTestId('add-meal-btn'));
      expect(screen.getByText('New Meal')).toBeTruthy();
    });

    it('deletes a meal when Delete Meal is clicked', () => {
      renderNutrition();
      const initialCount = screen.getAllByTestId(/^meal-\d+$/).length;
      fireEvent.click(screen.getAllByText('Delete Meal')[0]);
      expect(screen.getAllByTestId(/^meal-\d+$/).length).toBe(initialCount - 1);
    });

    it('updates meal name when Update Meal is clicked', () => {
      renderNutrition();
      fireEvent.click(screen.getAllByText('Update Meal')[0]);
      expect(screen.getByText('Updated Meal')).toBeTruthy();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount when clients list is empty', () => {
      renderNutrition();
      expect(mockFetchClients).toHaveBeenCalledWith({ status: 'active', limit: 100 });
    });

    it('does not call fetchClients when clients already loaded', () => {
      mockClients = [mockClient()];
      renderNutrition();
      expect(mockFetchClients).not.toHaveBeenCalled();
    });

    it('calls fetchNutritionPlans on mount', () => {
      renderNutrition();
      expect(mockFetchNutritionPlans).toHaveBeenCalled();
    });

    it('calls fetchNutritionLogs on mount', () => {
      renderNutrition();
      expect(mockFetchNutritionLogs).toHaveBeenCalled();
    });
  });

  // ── Save Plan ──────────────────────────────────────────────────────────────

  describe('Save Plan', () => {
    it('SAVE PLAN button is disabled when no client selected', () => {
      renderNutrition();
      const saveBtn = screen.getByText('SAVE PLAN').closest('button');
      expect(saveBtn.disabled).toBe(true);
    });

    it('SAVE PLAN button is enabled when client exists', () => {
      mockClients = [mockClient()];
      renderNutrition();
      const saveBtn = screen.getByText('SAVE PLAN').closest('button');
      expect(saveBtn.disabled).toBe(false);
    });

    it('calls createNutritionPlan when no plan exists', async () => {
      mockClients = [mockClient()];
      mockCreateNutritionPlan.mockResolvedValue({});
      renderNutrition();
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockCreateNutritionPlan).toHaveBeenCalled();
    });

    it('calls updateNutritionPlan when plan exists', async () => {
      mockClients = [mockClient()];
      mockNutritionPlans = [mockPlan()];
      mockUpdateNutritionPlan.mockResolvedValue({});
      renderNutrition();
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockUpdateNutritionPlan).toHaveBeenCalledWith('plan-1', expect.any(Object));
    });

    it('shows success toast after saving', async () => {
      mockClients = [mockClient()];
      mockCreateNutritionPlan.mockResolvedValue({});
      renderNutrition();
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockToastSuccess).toHaveBeenCalledWith('Nutrition plan deployed successfully');
    });

    it('shows error toast when save fails', async () => {
      mockClients = [mockClient()];
      mockCreateNutritionPlan.mockRejectedValue(new Error('Server error'));
      renderNutrition();
      await act(async () => { fireEvent.click(screen.getByText('SAVE PLAN')); });
      expect(mockToastError).toHaveBeenCalledWith('Server error');
    });
  });

  // ── Client Picker ──────────────────────────────────────────────────────────

  describe('Client Picker', () => {
    it('opens client menu when picker is clicked', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderNutrition();
      fireEvent.click(screen.getByText('Ahmed'));
      expect(screen.getByText('Sara')).toBeTruthy();
    });

    it('shows No active clients when no clients', () => {
      renderNutrition();
      fireEvent.click(screen.getByText('Select Client'));
      expect(screen.getByText('No active clients')).toBeTruthy();
    });
  });

});
