// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerProfile from './CustomerProfile';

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

// ── API service ──
vi.mock('../../services/auth.service', () => ({
  default: {
    post: vi.fn(),
  },
}));

import API from '../../services/auth.service';

// ── Overview Selectors (profile lives here per the component) ──
const mockFetchProfile = vi.fn();
const mockUpdateProfile = vi.fn();
const mockUploadAvatar = vi.fn();

let mockProfile = null;
let mockIsLoadingProfile = false;
let mockIsUploadingAvatar = false;

vi.mock('../../store/customer/overview/customerOverviewSelectors', () => ({
  useProfile: () => mockProfile,
  useIsLoadingProfile: () => mockIsLoadingProfile,
  useIsUploadingAvatar: () => mockIsUploadingAvatar,
  useFetchProfile: () => mockFetchProfile,
  useUpdateProfile: () => mockUpdateProfile,
  useUploadAvatar: () => mockUploadAvatar,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderProfile = () =>
  render(
    <MemoryRouter>
      <CustomerProfile />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerProfile Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockProfile = null;
    mockIsLoadingProfile = false;
    mockIsUploadingAvatar = false;
    mockUpdateProfile.mockReset();
    mockUploadAvatar.mockReset();
    API.post.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderProfile()).not.toThrow();
    });

    it('renders PROFILE title', () => {
      renderProfile();
      expect(screen.getByText('PROFILE')).toBeTruthy();
    });

    it('renders subtitle', () => {
      renderProfile();
      expect(screen.getByText('Your personal info and subscription')).toBeTruthy();
    });

    it('renders Personal Info section', () => {
      renderProfile();
      expect(screen.getByText('Personal Info')).toBeTruthy();
    });

    it('renders My Coach section', () => {
      renderProfile();
      expect(screen.getByText('My Coach')).toBeTruthy();
    });

    it('renders Subscription section', () => {
      renderProfile();
      expect(screen.getByText('Subscription')).toBeTruthy();
    });

    it('renders EDIT button', () => {
      renderProfile();
      expect(screen.getByText('EDIT')).toBeTruthy();
    });

    it('shows placeholder dashes when profile fields are missing', () => {
      renderProfile();
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons when loading profile', () => {
      mockIsLoadingProfile = true;
      renderProfile();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides Personal Info section while loading', () => {
      mockIsLoadingProfile = true;
      renderProfile();
      expect(screen.queryByText('Personal Info')).toBeNull();
    });
  });

  // ── Personal Info Display ─────────────────────────────────────────────────

  describe('Personal Info Display', () => {
    it('renders full name, email, phone and fitness goal', () => {
      mockProfile = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phoneNumber: '0100000000',
        fitnessGoal: 'Build muscle',
      };
      renderProfile();
      expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0);
      expect(screen.getByText('john@example.com')).toBeTruthy();
      expect(screen.getByText('0100000000')).toBeTruthy();
      expect(screen.getByText('Build muscle')).toBeTruthy();
    });

    it('renders the role chip, defaulting to Customer', () => {
      renderProfile();
      expect(screen.getByText('Customer')).toBeTruthy();
    });

    it('renders a custom role chip when provided', () => {
      mockProfile = { role: 'Premium Member' };
      renderProfile();
      expect(screen.getByText('Premium Member')).toBeTruthy();
    });
  });

  // ── Edit Mode ──────────────────────────────────────────────────────────────

  describe('Edit Mode', () => {
    it('enters edit mode when EDIT is clicked, prefilling the form', () => {
      mockProfile = { fullName: 'Jane Doe', phoneNumber: '0111111111', fitnessGoal: 'Lose fat' };
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      expect(screen.getByDisplayValue('Jane Doe')).toBeTruthy();
      expect(screen.getByDisplayValue('0111111111')).toBeTruthy();
      expect(screen.getByDisplayValue('Lose fat')).toBeTruthy();
    });

    it('shows CANCEL and SAVE buttons while editing', () => {
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      expect(screen.getByText('CANCEL')).toBeTruthy();
      expect(screen.getByText('SAVE')).toBeTruthy();
    });

    it('returns to view mode when CANCEL is clicked', () => {
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      fireEvent.click(screen.getByText('CANCEL'));
      expect(screen.getByText('EDIT')).toBeTruthy();
      expect(screen.queryByText('SAVE')).toBeNull();
    });

    it('calls updateProfile with the edited form values', async () => {
      mockUpdateProfile.mockResolvedValueOnce({});
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Updated Name' } });
      fireEvent.click(screen.getByText('SAVE'));

      await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalledWith(
          expect.objectContaining({ fullName: 'Updated Name' })
        );
      });
    });

    it('shows success toast and exits edit mode after saving', async () => {
      mockUpdateProfile.mockResolvedValueOnce({});
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      fireEvent.click(screen.getByText('SAVE'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Profile updated successfully');
        expect(screen.getByText('EDIT')).toBeTruthy();
      });
    });

    it('shows error toast when updateProfile rejects', async () => {
      mockUpdateProfile.mockRejectedValueOnce(new Error('Update failed'));
      renderProfile();
      fireEvent.click(screen.getByText('EDIT'));
      fireEvent.click(screen.getByText('SAVE'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Update failed');
      });
    });
  });

  // ── Avatar Upload ─────────────────────────────────────────────────────────

  describe('Avatar Upload', () => {
    it('shows the first letter of the name when there is no avatar', () => {
      mockProfile = { fullName: 'Zoe Adams' };
      renderProfile();
      expect(screen.getByText('Z')).toBeTruthy();
    });

    it('defaults to "U" when there is no profile name', () => {
      renderProfile();
      expect(screen.getByText('U')).toBeTruthy();
    });

    it('calls uploadAvatar when a file is selected', async () => {
      mockUploadAvatar.mockResolvedValueOnce({});
      renderProfile();

      const fileInput = document.querySelector('input[type="file"]');
      const file = new File(['photo'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(mockUploadAvatar).toHaveBeenCalledWith(file);
      });
    });

    it('shows success toast after avatar upload', async () => {
      mockUploadAvatar.mockResolvedValueOnce({});
      renderProfile();

      const fileInput = document.querySelector('input[type="file"]');
      const file = new File(['photo'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Photo updated successfully');
      });
    });

    it('shows error toast when avatar upload fails', async () => {
      mockUploadAvatar.mockRejectedValueOnce(new Error('Upload failed'));
      renderProfile();

      const fileInput = document.querySelector('input[type="file"]');
      const file = new File(['photo'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Upload failed');
      });
    });
  });

  // ── My Coach ───────────────────────────────────────────────────────────────

  describe('My Coach', () => {
    it('shows "No Coach Assigned" when there is no coach', () => {
      renderProfile();
      expect(screen.getByText('No Coach Assigned')).toBeTruthy();
    });

    it('shows REQUEST COACH button when there is no coach', () => {
      renderProfile();
      expect(screen.getByText('REQUEST COACH')).toBeTruthy();
    });

    it('shows "Coach Assigned" and LINKED chip when a coach is present', () => {
      mockProfile = { coachId: 'abc123def456' };
      renderProfile();
      expect(screen.getByText('Coach Assigned')).toBeTruthy();
      expect(screen.getByText('LINKED')).toBeTruthy();
    });

    it('shows a masked coach reference when a coach is present', () => {
      mockProfile = { coachId: 'abc123def456' };
      renderProfile();
      expect(screen.getByText('Ref: ...def456')).toBeTruthy();
    });
  });

  // ── Request Coach Modal ────────────────────────────────────────────────────

  describe('Request Coach Modal', () => {
    it('opens the modal when REQUEST COACH is clicked', () => {
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      expect(screen.getByText('Request a Coach')).toBeTruthy();
    });

    it('closes the modal when CANCEL is clicked', async () => {
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      fireEvent.click(screen.getByText('CANCEL'));
      await waitFor(() => {
        expect(screen.queryByText('Request a Coach')).toBeNull();
      });
    });

    it('shows an error toast when sending without a Coach ID', async () => {
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      fireEvent.click(screen.getByText('SEND REQUEST'));
      expect(toast.error).toHaveBeenCalledWith('Please enter a Coach ID');
      expect(API.post).not.toHaveBeenCalled();
    });

    it('calls the API with the entered Coach ID', async () => {
      API.post.mockResolvedValueOnce({});
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      fireEvent.change(screen.getByLabelText('Coach ID'), { target: { value: 'coach-42' } });
      fireEvent.click(screen.getByText('SEND REQUEST'));

      await waitFor(() => {
        expect(API.post).toHaveBeenCalledWith('/users/request-coach', { coachId: 'coach-42' });
      });
    });

    it('shows success toast and closes modal after a successful request', async () => {
      API.post.mockResolvedValueOnce({});
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      fireEvent.change(screen.getByLabelText('Coach ID'), { target: { value: 'coach-42' } });
      fireEvent.click(screen.getByText('SEND REQUEST'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Coach request sent successfully!');
        expect(screen.queryByText('Request a Coach')).toBeNull();
      });
    });

    it('shows an error toast when the request fails', async () => {
      API.post.mockRejectedValueOnce({ response: { data: { message: 'Coach not found' } } });
      renderProfile();
      fireEvent.click(screen.getByText('REQUEST COACH'));
      fireEvent.change(screen.getByLabelText('Coach ID'), { target: { value: 'bad-id' } });
      fireEvent.click(screen.getByText('SEND REQUEST'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Coach not found');
      });
    });
  });

  // ── Subscription ───────────────────────────────────────────────────────────

  describe('Subscription', () => {
    it('shows "No Active Plan" and INACTIVE chip by default', () => {
      renderProfile();
      expect(screen.getByText('No Active Plan')).toBeTruthy();
      expect(screen.getByText('INACTIVE')).toBeTruthy();
    });

    it('shows SUBSCRIBE button when the subscription is not active', () => {
      renderProfile();
      expect(screen.getByText('SUBSCRIBE')).toBeTruthy();
    });

    it('shows ACTIVE chip and hides SUBSCRIBE when subscription is active', () => {
      mockProfile = { subscriptionStatus: 'active', subscriptionPlan: 'Pro Plan' };
      renderProfile();
      expect(screen.getByText('ACTIVE')).toBeTruthy();
      expect(screen.getByText('Pro Plan')).toBeTruthy();
      expect(screen.queryByText('SUBSCRIBE')).toBeNull();
    });

    it('shows an error toast when subscribing without a coach', async () => {
      renderProfile();
      fireEvent.click(screen.getByText('SUBSCRIBE'));
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Please request a coach first before subscribing');
      });
      expect(API.post).not.toHaveBeenCalled();
    });

    it('calls the checkout API when subscribing with a coach assigned', async () => {
      API.post.mockResolvedValueOnce({ data: { data: { url: 'https://checkout.example.com' } } });
      mockProfile = { coachId: 'coach-1' };
      renderProfile();
      fireEvent.click(screen.getByText('SUBSCRIBE'));

      await waitFor(() => {
        expect(API.post).toHaveBeenCalledWith(
          '/payments/create-checkout-session',
          expect.objectContaining({ coachId: 'coach-1' })
        );
      });
    });

    it('shows an error toast when checkout session creation fails', async () => {
      API.post.mockRejectedValueOnce({ response: { data: { message: 'Payment error' } } });
      mockProfile = { coachId: 'coach-1' };
      renderProfile();
      fireEvent.click(screen.getByText('SUBSCRIBE'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Payment error');
      });
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchProfile on mount', () => {
      renderProfile();
      expect(mockFetchProfile).toHaveBeenCalled();
    });

    it('calls fetchProfile only once on mount', () => {
      renderProfile();
      expect(mockFetchProfile).toHaveBeenCalledTimes(1);
    });
  });

});
