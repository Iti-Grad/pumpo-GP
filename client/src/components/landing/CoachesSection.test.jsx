// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CoachesSection from './CoachesSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

let mockIsRTL = false;

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: mockIsRTL }),
}));

vi.mock('../../services/coaches.service', () => ({
  fetchCoachesService: vi.fn(),
}));

import { fetchCoachesService } from '../../services/coaches.service';

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = () =>
  render(
    <MemoryRouter>
      <CoachesSection />
    </MemoryRouter>
  );

const mockCoach = (overrides = {}) => ({
  _id: 'coach-1',
  fullName: 'Sara Ahmed',
  fitnessGoal: 'Weight Loss',
  clientCount: 24,
  avatar: null,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachesSection', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsRTL = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      expect(true).toBeTruthy();
    });

    it('renders the overline label', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      expect(screen.getByText('landing.coaches_section.overline')).toBeTruthy();
    });

    it('renders the headline and headline accent', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      // headline_accent's own text also contains "headline" as a substring,
      // so a loose regex match would hit both nodes — use exact strings instead.
      expect(screen.getAllByText((content, el) => el.textContent === 'landing.coaches_section.headline landing.coaches_section.headline_accent').length).toBeGreaterThan(0);
      expect(screen.getByText('landing.coaches_section.headline_accent')).toBeTruthy();
    });

    it('renders the subtitle', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      expect(screen.getByText('landing.coaches_section.subtitle')).toBeTruthy();
    });

    it('renders the view all button', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      expect(screen.getByText('landing.coaches_section.view_all')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows a spinner while fetching', () => {
      fetchCoachesService.mockReturnValueOnce(new Promise(() => {}));
      renderSection();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('hides the spinner once coaches load', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeNull();
      });
    });
  });

  // ── Fetching Coaches ───────────────────────────────────────────────────────

  describe('Fetching Coaches', () => {
    it('calls fetchCoachesService with page 1 and limit 3', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      expect(fetchCoachesService).toHaveBeenCalledWith({ page: 1, limit: 3 });
    });

    it('renders no coach cards when the fetch fails', async () => {
      fetchCoachesService.mockRejectedValueOnce(new Error('Network error'));
      await act(async () => { renderSection(); });
      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeNull();
      });
      expect(screen.queryByText('Sara Ahmed')).toBeNull();
    });
  });

  // ── Coach Cards ────────────────────────────────────────────────────────────

  describe('Coach Cards', () => {
    it('renders a card for each coach returned', async () => {
      fetchCoachesService.mockResolvedValueOnce({
        data: { data: { docs: [mockCoach({ _id: '1', fullName: 'Sara Ahmed' }), mockCoach({ _id: '2', fullName: 'Omar Khaled' })] } },
      });
      await act(async () => { renderSection(); });
      expect(screen.getByText('Sara Ahmed')).toBeTruthy();
      expect(screen.getByText('Omar Khaled')).toBeTruthy();
    });

    it('renders the fitness goal chip for a coach', async () => {
      fetchCoachesService.mockResolvedValueOnce({
        data: { data: { docs: [mockCoach({ fitnessGoal: 'Muscle Gain' })] } },
      });
      await act(async () => { renderSection(); });
      expect(screen.getByText('Muscle Gain')).toBeTruthy();
    });

    it('renders the client count for a coach', async () => {
      fetchCoachesService.mockResolvedValueOnce({
        data: { data: { docs: [mockCoach({ clientCount: 50 })] } },
      });
      await act(async () => { renderSection(); });
      expect(screen.getByText('50 coaches.clients')).toBeTruthy();
    });

    it('renders the professional coach label for each card', async () => {
      fetchCoachesService.mockResolvedValueOnce({
        data: { data: { docs: [mockCoach()] } },
      });
      await act(async () => { renderSection(); });
      expect(screen.getByText('coaches.professional_coach')).toBeTruthy();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('navigates to /coaches when the view all button is clicked', async () => {
      fetchCoachesService.mockResolvedValueOnce({ data: { data: { docs: [] } } });
      await act(async () => { renderSection(); });
      fireEvent.click(screen.getByText('landing.coaches_section.view_all'));
      expect(mockNavigate).toHaveBeenCalledWith('/coaches');
    });

    it('navigates to the coach profile when a coach card is clicked', async () => {
      fetchCoachesService.mockResolvedValueOnce({
        data: { data: { docs: [mockCoach({ _id: 'coach-77', fullName: 'Sara Ahmed' })] } },
      });
      await act(async () => { renderSection(); });
      fireEvent.click(screen.getByText('Sara Ahmed'));
      expect(mockNavigate).toHaveBeenCalledWith('/coaches/coach-77');
    });
  });

});
