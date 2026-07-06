// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ProfileAvatarSection from './ProfileAvatarSection';

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  profile: { fullName: 'John Doe', avatar: null },
  accent: '#C6F135',
  isDark: true,
  isSaving: false,
  onUpload: vi.fn(),
  t,
};

const renderSection = (props = {}) =>
  render(<ProfileAvatarSection {...defaultProps} {...props} />);

const getFileInput = () => document.querySelector('input[type="file"]');

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ProfileAvatarSection', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the profile name', () => {
      renderSection({ profile: { fullName: 'John Doe' } });
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('renders the avatar hint text', () => {
      renderSection();
      expect(screen.getByText('coach.profile.avatar_hint')).toBeTruthy();
    });

    it('shows "?" when there is no profile name', () => {
      renderSection({ profile: null });
     expect(screen.getAllByText('?').length).toBeGreaterThan(0);
    });

    it('renders initials when there is no avatar image', () => {
      renderSection({ profile: { fullName: 'Alice Smith', avatar: null } });
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('renders the avatar image when present, hiding the initials', () => {
      renderSection({ profile: { fullName: 'Alice Smith', avatar: 'https://example.com/avatar.jpg' } });
      const avatarImg = document.querySelector('.MuiAvatar-img');
      expect(avatarImg).toBeTruthy();
      expect(avatarImg.getAttribute('src')).toBe('https://example.com/avatar.jpg');
      expect(screen.queryByText('AS')).toBeNull();
    });

    it('renders a hidden file input accepting jpeg/png/webp', () => {
      renderSection();
      const input = getFileInput();
      expect(input).toBeTruthy();
      expect(input.getAttribute('accept')).toBe('image/jpeg,image/png,image/webp');
    });
  });

  // ── Upload Interaction ─────────────────────────────────────────────────────

  describe('Upload Interaction', () => {
    it('triggers the hidden file input when the camera button is clicked', () => {
      renderSection();
      const input = getFileInput();
      const clickSpy = vi.spyOn(input, 'click');
      const cameraIcon = document.querySelector('svg[data-testid="CameraAltIcon"]');
      fireEvent.click(cameraIcon.closest('button'));
      expect(clickSpy).toHaveBeenCalled();
    });

    it('calls onUpload with the selected file', () => {
      const onUpload = vi.fn();
      renderSection({ onUpload });
      const input = getFileInput();
      const file = new File(['data'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(input, { target: { files: [file] } });
      expect(onUpload).toHaveBeenCalledWith(file);
    });

    it('does not call onUpload when no file is selected', () => {
      const onUpload = vi.fn();
      renderSection({ onUpload });
      const input = getFileInput();
      fireEvent.change(input, { target: { files: [] } });
      expect(onUpload).not.toHaveBeenCalled();
    });
  });

  // ── Saving State ───────────────────────────────────────────────────────────

  describe('Saving State', () => {
    it('shows a loading spinner while saving', () => {
      renderSection({ isSaving: true });
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('hides the camera icon while saving', () => {
      renderSection({ isSaving: true });
      expect(document.querySelector('svg[data-testid="CameraAltIcon"]')).toBeNull();
    });

    it('disables the camera button while saving', () => {
      renderSection({ isSaving: true });
      const button = document.querySelector('.MuiCircularProgress-root').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('shows the camera icon when not saving', () => {
      renderSection({ isSaving: false });
      expect(document.querySelector('svg[data-testid="CameraAltIcon"]')).toBeTruthy();
    });
  });

});
