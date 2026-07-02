// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerCheckIn from './CustomerCheckIn';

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

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Check-in Selectors ──
const mockFetchCheckins = vi.fn();
const mockSubmitCheckin = vi.fn();
let mockCheckins = [];
let mockIsLoading = false;
let mockIsSubmitting = false;

vi.mock('../../store/customer/checkin/customerCheckinSelectors', () => ({
  useCustomerCheckins: () => mockCheckins,
  useIsLoadingCheckins: () => mockIsLoading,
  useIsSubmittingCheckin: () => mockIsSubmitting,
  useFetchCheckins: () => mockFetchCheckins,
  useSubmitCheckin: () => mockSubmitCheckin,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCheckIn = () =>
  render(
    <MemoryRouter>
      <CustomerCheckIn />
    </MemoryRouter>
  );

const mockCheckin = (id, { aiFeedback = null, weekStartDate = null, createdAt = new Date().toISOString() } = {}) => ({
  _id: id,
  aiFeedback,
  weekStartDate,
  createdAt,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerCheckIn Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckins = [];
    mockIsLoading = false;
    mockIsSubmitting = false;
    mockSubmitCheckin.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCheckIn()).not.toThrow();
    });

    it('renders WEEKLY CHECK-IN title', () => {
      renderCheckIn();
      expect(screen.getByText('WEEKLY CHECK-IN')).toBeTruthy();
    });

    it('renders subtitle', () => {
      renderCheckIn();
      expect(screen.getByText('Report your progress to your coach every week')).toBeTruthy();
    });

    it("renders This Week's Report section", () => {
      renderCheckIn();
      expect(screen.getByText("This Week's Report")).toBeTruthy();
    });

    it('renders Coach Feedback History section', () => {
      renderCheckIn();
      expect(screen.getByText('Coach Feedback History')).toBeTruthy();
    });

    it('renders weight input label', () => {
      renderCheckIn();
      expect(screen.getByText('Current Weight (kg) *')).toBeTruthy();
    });

    it('renders energy level label', () => {
      renderCheckIn();
      expect(screen.getByText('Energy Level')).toBeTruthy();
    });

    it('renders default energy chip at 5/10 Moderate', () => {
      renderCheckIn();
      expect(screen.getByText('5/10 — Moderate')).toBeTruthy();
    });

    it('renders progress photo slots', () => {
      renderCheckIn();
      expect(screen.getByText('Front')).toBeTruthy();
      expect(screen.getByText('Side')).toBeTruthy();
      expect(screen.getByText('Back')).toBeTruthy();
    });

    it('renders notes label', () => {
      renderCheckIn();
      expect(screen.getByText('Notes to Coach')).toBeTruthy();
    });

    it('renders submit button', () => {
      renderCheckIn();
      expect(screen.getByText('SUBMIT WEEKLY CHECK-IN')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeleton when loading feedback history', () => {
      mockIsLoading = true;
      renderCheckIn();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('still shows the check-in form while feedback is loading', () => {
      mockIsLoading = true;
      renderCheckIn();
      expect(screen.getByText("This Week's Report")).toBeTruthy();
    });
  });

  // ── Form Interactions ─────────────────────────────────────────────────────

  describe('Form Interactions', () => {
    it('updates weight field on change', () => {
      renderCheckIn();
      const weightInput = screen.getByPlaceholderText('e.g. 75.5');
      fireEvent.change(weightInput, { target: { value: '82.5' } });
      expect(weightInput.value).toBe('82.5');
    });

    it('updates notes field on change', () => {
      renderCheckIn();
      const notesInput = screen.getByPlaceholderText('How did you feel this week? Any injuries, challenges, or wins to share?');
      fireEvent.change(notesInput, { target: { value: 'Felt great this week' } });
      expect(notesInput.value).toBe('Felt great this week');
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────

  describe('Submission', () => {
    it('shows an error toast when submitting without weight', async () => {
      renderCheckIn();
      fireEvent.click(screen.getByText('SUBMIT WEEKLY CHECK-IN'));
      expect(toast.error).toHaveBeenCalledWith('Please enter your current weight');
      expect(mockSubmitCheckin).not.toHaveBeenCalled();
    });

    it('calls submitCheckin with correct payload', async () => {
      mockSubmitCheckin.mockResolvedValueOnce({});
      renderCheckIn();

      fireEvent.change(screen.getByPlaceholderText('e.g. 75.5'), { target: { value: '80' } });
      fireEvent.change(
        screen.getByPlaceholderText('How did you feel this week? Any injuries, challenges, or wins to share?'),
        { target: { value: 'All good' } }
      );
      fireEvent.click(screen.getByText('SUBMIT WEEKLY CHECK-IN'));

      await waitFor(() => {
        expect(mockSubmitCheckin).toHaveBeenCalledWith(
          expect.objectContaining({
            weight: 80,
            energyLevel: 5,
            notes: 'All good',
          })
        );
      });
    });

    it('shows a success toast and success screen after submitting', async () => {
      mockSubmitCheckin.mockResolvedValueOnce({});
      renderCheckIn();

      fireEvent.change(screen.getByPlaceholderText('e.g. 75.5'), { target: { value: '80' } });
      fireEvent.click(screen.getByText('SUBMIT WEEKLY CHECK-IN'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Check-in submitted to your coach!');
        expect(screen.getByText('Check-in Submitted!')).toBeTruthy();
      });
    });

    it('resets form and returns to form view after clicking SUBMIT ANOTHER', async () => {
      mockSubmitCheckin.mockResolvedValueOnce({});
      renderCheckIn();

      fireEvent.change(screen.getByPlaceholderText('e.g. 75.5'), { target: { value: '80' } });
      fireEvent.click(screen.getByText('SUBMIT WEEKLY CHECK-IN'));

      await waitFor(() => {
        expect(screen.getByText('Check-in Submitted!')).toBeTruthy();
      });

      fireEvent.click(screen.getByText('SUBMIT ANOTHER'));
      expect(screen.getByText("This Week's Report")).toBeTruthy();
      expect(screen.getByPlaceholderText('e.g. 75.5').value).toBe('');
    });

    it('shows an error toast when submitCheckin rejects', async () => {
      mockSubmitCheckin.mockRejectedValueOnce(new Error('Network error'));
      renderCheckIn();

      fireEvent.change(screen.getByPlaceholderText('e.g. 75.5'), { target: { value: '80' } });
      fireEvent.click(screen.getByText('SUBMIT WEEKLY CHECK-IN'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Network error');
      });
    });

    it('disables submit button while submitting', () => {
      mockIsSubmitting = true;
      renderCheckIn();
      const button = screen.getByText('SUBMITTING...');
      expect(button.closest('button').disabled).toBe(true);
    });
  });

  // ── Coach Feedback History ────────────────────────────────────────────────

  describe('Coach Feedback History', () => {
    it('shows "No feedback yet" when there are no checkins', () => {
      renderCheckIn();
      expect(screen.getByText('No feedback yet')).toBeTruthy();
    });

    it('renders checkin entries when present', () => {
      mockCheckins = [mockCheckin('1'), mockCheckin('2')];
      renderCheckIn();
      expect(screen.queryByText('No feedback yet')).toBeNull();
    });

    it('renders AI/coach feedback text when present', () => {
      mockCheckins = [mockCheckin('1', { aiFeedback: 'Great progress this week!' })];
      renderCheckIn();
      expect(screen.getByText('Coach Feedback')).toBeTruthy();
      expect(screen.getByText(/Great progress this week!/)).toBeTruthy();
    });

    it('does not render feedback block when aiFeedback is missing', () => {
      mockCheckins = [mockCheckin('1')];
      renderCheckIn();
      expect(screen.queryByText('Coach Feedback')).toBeNull();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchCheckins on mount', () => {
      renderCheckIn();
      expect(mockFetchCheckins).toHaveBeenCalled();
    });

    it('calls fetchCheckins only once', () => {
      renderCheckIn();
      expect(mockFetchCheckins).toHaveBeenCalledTimes(1);
    });
  });

});
