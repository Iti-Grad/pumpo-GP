// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CoachDetailsPage from './CoachDetailsPage';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: 'coach-123' }),
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../components/landing/LandingNavbar', () => ({
  default: () => <div data-testid="landing-navbar" />,
}));

vi.mock('../../components/landing/LandingFooter', () => ({
  default: () => <div data-testid="landing-footer" />,
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Coaches service ──
vi.mock('../../services/coaches.service', () => ({
  fetchCoachByIdService: vi.fn(),
  createCheckoutSessionService: vi.fn(),
}));

import { fetchCoachByIdService, createCheckoutSessionService } from '../../services/coaches.service';

// ── Auth store ──
let mockAuthState = { isAuthenticated: false, user: null };

vi.mock('../../store/auth/authStore', () => ({
  default: () => mockAuthState,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderPage = () =>
  render(
    <MemoryRouter>
      <CoachDetailsPage />
    </MemoryRouter>
  );

const mockCoach = (overrides = {}) => ({
  _id: 'coach-123',
  fullName: 'Sara Ahmed',
  fitnessGoal: 'Weight Loss',
  clientCount: 24,
  createdAt: new Date('2023-05-01').toISOString(),
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachDetailsPage', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = { isAuthenticated: false, user: null };
  });

  afterEach(() => {
    cleanup();
  });

  // ── Loading & Error States ────────────────────────────────────────────────

  describe('Loading & Error States', () => {
    it('renders without crashing', () => {
      fetchCoachByIdService.mockReturnValueOnce(new Promise(() => {}));
      expect(() => renderPage()).not.toThrow();
    });

    it('shows a loading spinner while fetching', () => {
      fetchCoachByIdService.mockReturnValueOnce(new Promise(() => {}));
      renderPage();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('shows "coach not found" message when the fetch fails', async () => {
      fetchCoachByIdService.mockRejectedValueOnce(new Error('Not found'));
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('coaches.coach_not_found')).toBeTruthy();
      });
    });

    it('navigates back to coaches list when clicked from the error state', async () => {
      fetchCoachByIdService.mockRejectedValueOnce(new Error('Not found'));
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('coaches.back_to_coaches')).toBeTruthy();
      });
      fireEvent.click(screen.getByText('coaches.back_to_coaches'));
      expect(mockNavigate).toHaveBeenCalledWith('/coaches');
    });

    it('renders the coach page once data loads successfully', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('Sara Ahmed')).toBeTruthy();
      });
    });
  });

  // ── Coach Info ────────────────────────────────────────────────────────────

  describe('Coach Info', () => {
    it('renders the navbar and footer', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      expect(screen.getByTestId('landing-navbar')).toBeTruthy();
      await waitFor(() => {
        expect(screen.getByTestId('landing-footer')).toBeTruthy();
      });
    });

    it('renders the fitness goal chip', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach({ fitnessGoal: 'Muscle Gain' }) } });
      renderPage();
      await waitFor(() => {
        expect(screen.getAllByText('Muscle Gain').length).toBeGreaterThan(0);
      });
    });

    it('renders custom bio when provided', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ bio: 'I love helping people transform their lives.' }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('I love helping people transform their lives.')).toBeTruthy();
      });
    });

    it('renders a generated bio when none is provided', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ bio: undefined, fitnessGoal: 'Weight Loss' }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText(/is a professional coach specializing in Weight Loss/)).toBeTruthy();
      });
    });

    it('renders client count', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach({ clientCount: 42 }) } });
      renderPage();
      await waitFor(() => {
        expect(screen.getAllByText(/42/).length).toBeGreaterThan(0);
      });
    });

    it('renders the joined year derived from createdAt', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ createdAt: new Date('2022-01-01').toISOString() }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getAllByText(/2022/).length).toBeGreaterThan(0);
      });
    });
  });

  // ── Specializations & Certifications ──────────────────────────────────────

  describe('Specializations & Certifications', () => {
    it('renders specializations chips', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ specializations: ['Strength', 'Cardio'] }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('Strength')).toBeTruthy();
        expect(screen.getByText('Cardio')).toBeTruthy();
      });
    });

    it('falls back to fitnessGoal as a specialization when none are listed', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ specializations: [], fitnessGoal: 'Endurance' }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getAllByText('Endurance').length).toBeGreaterThan(0);
      });
    });

    it('renders certifications when present', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ certifications: ['NASM CPT', 'ACE Nutrition'] }) },
      });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('NASM CPT')).toBeTruthy();
        expect(screen.getByText('ACE Nutrition')).toBeTruthy();
      });
    });

    it('does not render Certifications heading when there are none', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach({ certifications: [] }) } });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('Sara Ahmed')).toBeTruthy();
      });
      expect(screen.queryByText('Certifications')).toBeNull();
    });
  });

  // ── Social Links ───────────────────────────────────────────────────────────

  describe('Social Links', () => {
    it('renders an Instagram link with a proper https href', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ socialLinks: { instagram: 'instagram.com/sara' } }) },
      });
      renderPage();
      await waitFor(() => {
        const link = screen.getByText('Instagram').closest('a');
        expect(link.getAttribute('href')).toBe('https://instagram.com/sara');
      });
    });

    it('keeps an already-prefixed URL untouched', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({
        data: { data: mockCoach({ socialLinks: { website: 'https://sara-coaching.com' } }) },
      });
      renderPage();
      await waitFor(() => {
        const link = screen.getByText('Website').closest('a');
        expect(link.getAttribute('href')).toBe('https://sara-coaching.com');
      });
    });

    it('does not render social links when none are provided', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach({ socialLinks: null }) } });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('Sara Ahmed')).toBeTruthy();
      });
      expect(screen.queryByText('Instagram')).toBeNull();
    });
  });

  // ── Subscribe: Not Authenticated ──────────────────────────────────────────

  describe('Subscribe — Not Authenticated', () => {
    it('opens the auth modal when subscribing while logged out', async () => {
      mockAuthState = { isAuthenticated: false, user: null };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => {
        expect(screen.getByText('coaches.subscribe')).toBeTruthy();
      });
      fireEvent.click(screen.getByText('coaches.subscribe'));
      expect(screen.getByText('Sign up to Subscribe')).toBeTruthy();
    });

    it('navigates to register from the auth modal', async () => {
      mockAuthState = { isAuthenticated: false, user: null };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText("Join Now — It's Free"));
      expect(mockNavigate).toHaveBeenCalledWith('/register');
    });

    it('navigates to login from the auth modal', async () => {
      mockAuthState = { isAuthenticated: false, user: null };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('Already have an account? Log in'));
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('does not call createCheckoutSessionService when logged out', async () => {
      mockAuthState = { isAuthenticated: false, user: null };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      expect(createCheckoutSessionService).not.toHaveBeenCalled();
    });
  });

  // ── Subscribe: Wrong Role ─────────────────────────────────────────────────

  describe('Subscribe — Wrong Role', () => {
    it('opens the "Clients Only" modal for a Coach account', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Coach' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      expect(screen.getByText('Clients Only')).toBeTruthy();
      expect(screen.getByText(/Coaches cannot subscribe to other coaches\./)).toBeTruthy();
    });

    it('shows the admin-specific message for non-Coach, non-Customer roles', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Admin' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      expect(screen.getByText(/Admin accounts cannot subscribe to coaches\./)).toBeTruthy();
    });

    it('closes the role modal when "Got it" is clicked', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Coach' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('Got it'));
      await waitFor(() => {
        expect(screen.queryByText('Clients Only')).toBeNull();
      });
    });
  });

  // ── Subscribe: Client Account ─────────────────────────────────────────────

  describe('Subscribe — Client Account', () => {
    it('calls createCheckoutSessionService with the coach id', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Customer' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      createCheckoutSessionService.mockResolvedValueOnce({ data: { data: { url: 'https://checkout.example.com' } } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));

      await waitFor(() => {
        expect(createCheckoutSessionService).toHaveBeenCalledWith('coach-123', 99);
      });
    });

    it('shows an error toast when no checkout URL is returned', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Customer' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      createCheckoutSessionService.mockResolvedValueOnce({ data: { data: {} } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Could not create checkout session.');
      });
    });

    it('shows an error toast when the checkout request fails', async () => {
      mockAuthState = { isAuthenticated: true, user: { role: 'Customer' } };
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      createCheckoutSessionService.mockRejectedValueOnce({ response: { data: { message: 'Payment failed' } } });
      renderPage();
      await waitFor(() => screen.getByText('coaches.subscribe'));
      fireEvent.click(screen.getByText('coaches.subscribe'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Payment failed');
      });
    });
  });

  // ── Service Calls ──────────────────────────────────────────────────────────

  describe('Service Calls', () => {
    it('calls fetchCoachByIdService with the id from the route params', async () => {
      fetchCoachByIdService.mockResolvedValueOnce({ data: { data: mockCoach() } });
      renderPage();
      await waitFor(() => {
        expect(fetchCoachByIdService).toHaveBeenCalledWith('coach-123');
      });
    });
  });

});
