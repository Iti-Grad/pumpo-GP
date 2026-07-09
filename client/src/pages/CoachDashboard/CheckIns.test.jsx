// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import CheckIns from './CheckIns';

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
}));

// ── Clients Store ──
const mockFetchClients = vi.fn();
const mockFetchClientProgress = vi.fn();
let mockClients = [];
let mockClientProgress = [];

vi.mock('../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector({
    clients: mockClients,
    fetchClients: mockFetchClients,
    clientProgress: mockClientProgress,
    fetchClientProgress: mockFetchClientProgress,
  }),
}));

// ── CheckIns Store ──
const mockFetchClientLogs = vi.fn();
const mockFetchScores = vi.fn();
const mockFetchCheckIns = vi.fn();
const mockFetchProgressPhotos = vi.fn();
const mockSubmitAdherenceScore = vi.fn();
const mockClearLogs = vi.fn();

vi.mock('../../store/coach/checkins/checkinsStore', () => ({
  default: (selector) => selector({
    clientLogs: [],
    scores: [],
    checkIns: [],
    progressPhotos: [],
    isLoadingLogs: false,
    isLoadingCheckIns: false,
    fetchClientLogs: mockFetchClientLogs,
    fetchScores: mockFetchScores,
    fetchCheckIns: mockFetchCheckIns,
    fetchProgressPhotos: mockFetchProgressPhotos,
    submitAdherenceScore: mockSubmitAdherenceScore,
    clearLogs: mockClearLogs,
  }),
}));

// ── Components ──
vi.mock('../../components/coach-dashboard/checkins/ClientSelector', () => ({
  default: ({ clients, onClientChange }) => (
    <div data-testid="client-selector">
      <select onChange={onClientChange} data-testid="client-select">
        {clients.map(c => <option key={c._id} value={c._id}>{c.username}</option>)}
      </select>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/checkins/WeeklyFeedback', () => ({
  default: () => <div data-testid="weekly-feedback" />,
}));

vi.mock('../../components/coach-dashboard/checkins/WeightChart', () => ({
  default: () => <div data-testid="weight-chart" />,
}));

vi.mock('../../components/coach-dashboard/checkins/ProgressPhotos', () => ({
  default: () => <div data-testid="progress-photos" />,
}));

vi.mock('../../components/coach-dashboard/checkins/CoachFeedbackForm', () => ({
  default: ({ onFeedbackChange, onSubmit, feedback }) => (
    <div data-testid="coach-feedback-form">
      <input
        data-testid="feedback-input"
        value={feedback}
        onChange={(e) => onFeedbackChange(e.target.value)}
      />
      <button data-testid="submit-feedback" onClick={onSubmit}>Submit</button>
    </div>
  ),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCheckIns = (clientId = '') =>
  render(
    <MemoryRouter initialEntries={[`/coach/dashboard/check-ins/${clientId}`]}>
      <Routes>
        <Route path="/coach/dashboard/check-ins/:clientId" element={<CheckIns />} />
        <Route path="/coach/dashboard/check-ins/" element={<CheckIns />} />
      </Routes>
    </MemoryRouter>
  );

const mockClient = { _id: 'client-1', username: 'Ahmed', profile: { fullName: 'Ahmed Mohamed' } };

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CheckIns Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockClientProgress = [];
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering - No Clients ─────────────────────────────────────────────────

  describe('Rendering - No Clients', () => {
    it('renders without crashing', () => {
      expect(() => renderCheckIns()).not.toThrow();
    });

    it('renders client selector', () => {
      renderCheckIns();
      expect(screen.getByTestId('client-selector')).toBeTruthy();
    });

    it('does not show weekly feedback when no active client', () => {
      renderCheckIns();
      expect(screen.queryByTestId('weekly-feedback')).toBeNull();
    });

    it('does not show weight chart when no active client', () => {
      renderCheckIns();
      expect(screen.queryByTestId('weight-chart')).toBeNull();
    });

    it('does not show progress photos when no active client', () => {
      renderCheckIns();
      expect(screen.queryByTestId('progress-photos')).toBeNull();
    });

    it('does not show coach feedback form when no active client', () => {
      renderCheckIns();
      expect(screen.queryByTestId('coach-feedback-form')).toBeNull();
    });
  });

  // ── Rendering - With Clients But No Active Client ──────────────────────────

  describe('Rendering - Clients List But No Selection', () => {
    it('shows select client message when clients exist but none selected', () => {
      mockClients = [mockClient];
      renderCheckIns('');
      expect(screen.getByText('Select a client above to view their check-ins.')).toBeTruthy();
    });
  });

  // ── Rendering - With Active Client ────────────────────────────────────────

  describe('Rendering - With Active Client', () => {
    beforeEach(() => {
      mockClients = [mockClient];
    });

    it('renders weekly feedback when active client exists', () => {
      renderCheckIns('client-1');
      expect(screen.getByTestId('weekly-feedback')).toBeTruthy();
    });

    it('renders weight chart when active client exists', () => {
      renderCheckIns('client-1');
      expect(screen.getByTestId('weight-chart')).toBeTruthy();
    });

    it('renders progress photos when active client exists', () => {
      renderCheckIns('client-1');
      expect(screen.getByTestId('progress-photos')).toBeTruthy();
    });

    it('renders coach feedback form when active client exists', () => {
      renderCheckIns('client-1');
      expect(screen.getByTestId('coach-feedback-form')).toBeTruthy();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount when clients list is empty', () => {
      mockClients = [];
      renderCheckIns();
      expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 100 });
    });

    it('does not call fetchClients when clients already loaded', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockFetchClients).not.toHaveBeenCalled();
    });

    it('calls fetchClientLogs when active client changes', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockFetchClientLogs).toHaveBeenCalledWith('client-1');
    });

    it('calls fetchScores when active client changes', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockFetchScores).toHaveBeenCalledWith('client-1');
    });

    it('calls fetchCheckIns when active client changes', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockFetchCheckIns).toHaveBeenCalledWith('client-1');
    });

    it('calls fetchProgressPhotos when active client changes', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockFetchProgressPhotos).toHaveBeenCalledWith('client-1');
    });

    it('calls clearLogs when active client changes', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      expect(mockClearLogs).toHaveBeenCalled();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('navigates to client check-ins when client is selected', () => {
      mockClients = [mockClient];
      renderCheckIns('client-1');
      const select = screen.getByTestId('client-select');
      fireEvent.change(select, { target: { value: 'client-1' } });
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/check-ins/client-1');
    });
  });

  // ── Feedback Form ──────────────────────────────────────────────────────────

  describe('Feedback Form', () => {
    beforeEach(() => {
      mockClients = [mockClient];
    });

    it('feedback input starts empty', () => {
      renderCheckIns('client-1');
      const input = screen.getByTestId('feedback-input');
      expect(input.value).toBe('');
    });

    it('feedback input accepts text', () => {
      renderCheckIns('client-1');
      const input = screen.getByTestId('feedback-input');
      fireEvent.change(input, { target: { value: 'Great progress!' } });
      expect(input.value).toBe('Great progress!');
    });

    it('submit button exists', () => {
      renderCheckIns('client-1');
      expect(screen.getByTestId('submit-feedback')).toBeTruthy();
    });

    it('calls submitAdherenceScore when feedback is submitted with text', async () => {
      mockSubmitAdherenceScore.mockResolvedValue({});
      renderCheckIns('client-1');
      const input = screen.getByTestId('feedback-input');
      fireEvent.change(input, { target: { value: 'Keep it up!' } });
      const submitBtn = screen.getByTestId('submit-feedback');
      await act(async () => { fireEvent.click(submitBtn); });
      expect(mockSubmitAdherenceScore).toHaveBeenCalled();
    });
  });

});
