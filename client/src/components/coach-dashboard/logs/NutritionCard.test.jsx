// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import NutritionCard from './NutritionCard';

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const mockLog = (overrides = {}) => ({
  _id: 'log-1',
  status: 'pending',
  date: '2026-03-05T00:00:00.000Z',
  totalDailyCalories: 2200,
  meals: [],
  ...overrides,
});

const defaultProps = {
  log: mockLog(),
  isDark: true,
  isRTL: false,
  t,
  onMarkReviewed: vi.fn(),
};

const renderCard = (props = {}) =>
  render(<NutritionCard {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('NutritionCard', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCard()).not.toThrow();
    });

    it('renders the nutrition tab label', () => {
      renderCard();
      expect(screen.getByText('coach.logs.tab_nutrition')).toBeTruthy();
    });

    it('renders the formatted log date', () => {
      renderCard({ log: mockLog({ date: '2026-03-05T00:00:00.000Z' }) });
      expect(screen.getByText('Thu, Mar 5, 2026')).toBeTruthy();
    });

    it('falls back to createdAt when date is missing', () => {
      renderCard({ log: mockLog({ date: null, createdAt: '2026-06-10T00:00:00.000Z' }) });
      expect(screen.getByText('Wed, Jun 10, 2026')).toBeTruthy();
    });

    it('shows "—" when there is no date at all', () => {
      renderCard({ log: mockLog({ date: null, createdAt: null }) });
      expect(screen.getByText('—')).toBeTruthy();
    });
  });

  // ── Calories ───────────────────────────────────────────────────────────────

  describe('Calories', () => {
    it('renders the total daily calories when present', () => {
      renderCard({ log: mockLog({ totalDailyCalories: 1800 }) });
      expect(screen.getByText('1800 kcal')).toBeTruthy();
    });

    it('does not render calories when totalDailyCalories is missing', () => {
      renderCard({ log: mockLog({ totalDailyCalories: null }) });
      expect(screen.queryByText(/^\d+ kcal$/)).toBeNull();
    });
  });

  // ── Status Chip ────────────────────────────────────────────────────────────

  describe('Status Chip', () => {
    it('shows the pending status label when the log is pending', () => {
      renderCard({ log: mockLog({ status: 'pending' }) });
      expect(screen.getByText('coach.logs.status_pending')).toBeTruthy();
    });

    it('shows the reviewed status label when the log is reviewed', () => {
      renderCard({ log: mockLog({ status: 'reviewed' }) });
      expect(screen.getByText('coach.logs.status_reviewed')).toBeTruthy();
    });

    it('calls onMarkReviewed with the log id when a pending chip is clicked', async () => {
      const onMarkReviewed = vi.fn().mockResolvedValueOnce({});
      renderCard({ log: mockLog({ _id: 'log-42', status: 'pending' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_pending'));

      await waitFor(() => {
        expect(onMarkReviewed).toHaveBeenCalledWith('log-42', 'reviewed');
      });
    });

    it('does not call onMarkReviewed when a reviewed chip is clicked', () => {
      const onMarkReviewed = vi.fn();
      renderCard({ log: mockLog({ status: 'reviewed' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_reviewed'));
      expect(onMarkReviewed).not.toHaveBeenCalled();
    });

    it('shows a loading spinner while marking as reviewed', async () => {
      let resolvePromise;
      const onMarkReviewed = vi.fn(() => new Promise((res) => { resolvePromise = res; }));
      renderCard({ log: mockLog({ status: 'pending' }), onMarkReviewed });
      fireEvent.click(screen.getByText('coach.logs.status_pending'));

      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
      });

      resolvePromise({});
    });

    it('does not trigger a second call while already loading', async () => {
      let resolvePromise;
      const onMarkReviewed = vi.fn(() => new Promise((res) => { resolvePromise = res; }));
      renderCard({ log: mockLog({ status: 'pending' }), onMarkReviewed });

      const chip = screen.getByText('coach.logs.status_pending');
      fireEvent.click(chip);
      fireEvent.click(chip);

      expect(onMarkReviewed).toHaveBeenCalledTimes(1);
      resolvePromise({});
    });
  });

  // ── Meals ──────────────────────────────────────────────────────────────────

  describe('Meals', () => {
    it('shows the "no meals" message when there are no meals', () => {
      renderCard({ log: mockLog({ meals: [] }) });
      expect(screen.getByText('coach.logs.no_meals')).toBeTruthy();
    });

    it('renders the meal name when present', () => {
      renderCard({ log: mockLog({ meals: [{ mealName: 'Breakfast' }] }) });
      expect(screen.getByText('Breakfast')).toBeTruthy();
    });

    it('falls back to a generic meal label with index when mealName is missing', () => {
      renderCard({ log: mockLog({ meals: [{}, {}] }) });
      expect(screen.getByText('coach.logs.meals 1')).toBeTruthy();
      expect(screen.getByText('coach.logs.meals 2')).toBeTruthy();
    });

    it('renders meal macros when present', () => {
      renderCard({
        log: mockLog({
          meals: [{ mealName: 'Lunch', calories: 500, protein: 40, carbs: 60, fat: 15 }],
        }),
      });
      expect(screen.getByText('500 kcal')).toBeTruthy();
      expect(screen.getByText('P 40g')).toBeTruthy();
      expect(screen.getByText('C 60g')).toBeTruthy();
      expect(screen.getByText('F 15g')).toBeTruthy();
    });

    it('does not render macro fields that are missing', () => {
      renderCard({
        log: mockLog({
          meals: [{ mealName: 'Snack', calories: 200 }],
        }),
      });
      expect(screen.getByText('200 kcal')).toBeTruthy();
      expect(screen.queryByText(/^P /)).toBeNull();
      expect(screen.queryByText(/^C /)).toBeNull();
      expect(screen.queryByText(/^F /)).toBeNull();
    });

    it('renders food chips for a meal', () => {
      renderCard({
        log: mockLog({
          meals: [{ mealName: 'Dinner', foods: ['Chicken', 'Rice', 'Broccoli'] }],
        }),
      });
      expect(screen.getByText('Chicken')).toBeTruthy();
      expect(screen.getByText('Rice')).toBeTruthy();
      expect(screen.getByText('Broccoli')).toBeTruthy();
    });

    it('renders multiple meals', () => {
      renderCard({
        log: mockLog({
          meals: [{ mealName: 'Breakfast' }, { mealName: 'Lunch' }, { mealName: 'Dinner' }],
        }),
      });
      expect(screen.getByText('Breakfast')).toBeTruthy();
      expect(screen.getByText('Lunch')).toBeTruthy();
      expect(screen.getByText('Dinner')).toBeTruthy();
    });
  });

});
