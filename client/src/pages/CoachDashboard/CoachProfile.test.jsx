// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CoachProfile from './CoachProfile';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
}));

vi.mock('../../components/coach-dashboard/profile/ProfileAvatarSection', () => ({
  default: ({ onUpload }) => (
    <div data-testid="profile-avatar">
      <button onClick={() => onUpload(new File([''], 'photo.jpg'))}>Upload Photo</button>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/profile/ProfileBasicInfo', () => ({
  default: ({ data, onChange }) => (
    <div data-testid="profile-basic-info">
      <input
        data-testid="fullname-input"
        value={data.fullName}
        onChange={(e) => onChange('fullName', e.target.value)}
        placeholder="Full Name"
      />
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/profile/ProfileExpertise', () => ({
  default: () => <div data-testid="profile-expertise" />,
}));

vi.mock('../../components/coach-dashboard/profile/ProfileSocialLinks', () => ({
  default: () => <div data-testid="profile-social-links" />,
}));

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();
vi.mock('react-hot-toast', () => ({
  default: { error: (...a) => mockToastError(...a), success: (...a) => mockToastSuccess(...a) },
}));

const mockFetchProfile = vi.fn();
const mockUpdateProfile = vi.fn();
const mockUploadAvatar = vi.fn();
let mockProfile = null;
let mockIsLoading = false;
let mockIsSaving = false;

vi.mock('../../store/coach/profile/coachProfileStore', () => ({
  default: () => ({
    profile: mockProfile,
    isLoading: mockIsLoading,
    isSaving: mockIsSaving,
    fetchProfile: mockFetchProfile,
    updateProfile: mockUpdateProfile,
    uploadAvatar: mockUploadAvatar,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCoachProfile = () =>
  render(
    <MemoryRouter>
      <CoachProfile />
    </MemoryRouter>
  );

const mockProfileData = {
  fullName: 'Coach Ahmed',
  bio: 'Professional fitness coach',
  fitnessGoal: 'Fat Loss',
  gender: 'Male',
  age: '30',
  phoneNumber: '+20 100 000 0000',
  experience: '5 years',
  certifications: ['NASM', 'ACE'],
  specializations: ['Weight Loss', 'Strength'],
  socialLinks: { instagram: 'coach_ahmed' },
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachProfile Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockProfile = null;
    mockIsLoading = false;
    mockIsSaving = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCoachProfile()).not.toThrow();
    });

    it('renders page title', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.profile.title')).toBeTruthy();
    });

    it('renders page subtitle', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.profile.subtitle')).toBeTruthy();
    });

    it('renders dashboard label', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.dashboard')).toBeTruthy();
    });

    it('renders save button', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.profile.save')).toBeTruthy();
    });

    it('renders profile avatar section', () => {
      renderCoachProfile();
      expect(screen.getByTestId('profile-avatar')).toBeTruthy();
    });

    it('renders profile basic info section', () => {
      renderCoachProfile();
      expect(screen.getByTestId('profile-basic-info')).toBeTruthy();
    });

    it('renders profile expertise section', () => {
      renderCoachProfile();
      expect(screen.getByTestId('profile-expertise')).toBeTruthy();
    });

    it('renders profile social links section', () => {
      renderCoachProfile();
      expect(screen.getByTestId('profile-social-links')).toBeTruthy();
    });

    it('renders preview label', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.profile.preview_label')).toBeTruthy();
    });

    it('renders preview hint', () => {
      renderCoachProfile();
      expect(screen.getByText('coach.profile.preview_hint')).toBeTruthy();
    });

    it('renders — as placeholder in preview when no fullName', () => {
      renderCoachProfile();
      expect(screen.getByText('—')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons when loading', () => {
      mockIsLoading = true;
      renderCoachProfile();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides form sections when loading', () => {
      mockIsLoading = true;
      renderCoachProfile();
      expect(screen.queryByTestId('profile-basic-info')).toBeNull();
    });
  });

  // ── Profile Data ───────────────────────────────────────────────────────────

  describe('Profile Data', () => {
    it('shows full name in preview when profile is loaded', () => {
      mockProfile = mockProfileData;
      renderCoachProfile();
      expect(screen.getByText('Coach Ahmed')).toBeTruthy();
    });

    it('shows fitness goal in preview when profile is loaded', () => {
      mockProfile = mockProfileData;
      renderCoachProfile();
      expect(screen.getByText('Fat Loss')).toBeTruthy();
    });

    it('shows bio in preview when profile is loaded', () => {
      mockProfile = mockProfileData;
      renderCoachProfile();
      expect(screen.getByText('Professional fitness coach')).toBeTruthy();
    });

    it('shows specializations in preview', () => {
      mockProfile = mockProfileData;
      renderCoachProfile();
      expect(screen.getByText('Weight Loss')).toBeTruthy();
      expect(screen.getByText('Strength')).toBeTruthy();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchProfile on mount', () => {
      renderCoachProfile();
      expect(mockFetchProfile).toHaveBeenCalled();
    });
  });

  // ── Save Button ────────────────────────────────────────────────────────────

  describe('Save Button', () => {
    it('save button is enabled when not saving', () => {
      renderCoachProfile();
      const saveBtn = screen.getByText('coach.profile.save').closest('button');
      expect(saveBtn.disabled).toBe(false);
    });

    it('save button is disabled when saving', () => {
      mockIsSaving = true;
      renderCoachProfile();
      const savingBtn = screen.getByText('...').closest('button');
      expect(savingBtn.disabled).toBe(true);
    });

    it('shows error toast when saving with empty full name', async () => {
      renderCoachProfile();
      await act(async () => {
        fireEvent.click(screen.getByText('coach.profile.save'));
      });
      expect(mockToastError).toHaveBeenCalledWith('Full name is required');
    });

    it('calls updateProfile when saving with valid full name', async () => {
      mockUpdateProfile.mockResolvedValue({});
      renderCoachProfile();
      fireEvent.change(screen.getByTestId('fullname-input'), {
        target: { value: 'Ahmed Coach' },
      });
      await act(async () => {
        fireEvent.click(screen.getByText('coach.profile.save'));
      });
      expect(mockUpdateProfile).toHaveBeenCalled();
    });

    it('shows success toast after successful save', async () => {
      mockUpdateProfile.mockResolvedValue({});
      renderCoachProfile();
      fireEvent.change(screen.getByTestId('fullname-input'), {
        target: { value: 'Ahmed Coach' },
      });
      await act(async () => {
        fireEvent.click(screen.getByText('coach.profile.save'));
      });
      expect(mockToastSuccess).toHaveBeenCalledWith('coach.profile.saved');
    });

    it('shows error toast when save fails', async () => {
      mockUpdateProfile.mockRejectedValue({ response: { data: { message: 'Server error' } } });
      renderCoachProfile();
      fireEvent.change(screen.getByTestId('fullname-input'), {
        target: { value: 'Ahmed Coach' },
      });
      await act(async () => {
        fireEvent.click(screen.getByText('coach.profile.save'));
      });
      expect(mockToastError).toHaveBeenCalledWith('Server error');
    });
  });

  // ── Avatar Upload ──────────────────────────────────────────────────────────

  describe('Avatar Upload', () => {
    it('calls uploadAvatar when photo is uploaded', async () => {
      mockUploadAvatar.mockResolvedValue({});
      renderCoachProfile();
      await act(async () => {
        fireEvent.click(screen.getByText('Upload Photo'));
      });
      expect(mockUploadAvatar).toHaveBeenCalled();
    });

    it('shows success toast after avatar upload', async () => {
      mockUploadAvatar.mockResolvedValue({});
      renderCoachProfile();
      await act(async () => {
        fireEvent.click(screen.getByText('Upload Photo'));
      });
      expect(mockToastSuccess).toHaveBeenCalledWith('Photo updated');
    });

    it('shows error toast when avatar upload fails', async () => {
      mockUploadAvatar.mockRejectedValue(new Error('Upload failed'));
      renderCoachProfile();
      await act(async () => {
        fireEvent.click(screen.getByText('Upload Photo'));
      });
      expect(mockToastError).toHaveBeenCalledWith('Failed to upload photo');
    });
  });

});
