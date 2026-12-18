// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Settings from './Settings';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockToggleTheme = vi.fn();
let mockMode = 'dark';

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: mockMode, toggleTheme: mockToggleTheme }),
}));

const mockSetLang = vi.fn();
let mockLang = 'en';

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ lang: mockLang, setLang: mockSetLang, t }),
  };
});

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

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSettings = () =>
  render(
    <MemoryRouter>
      <Settings />
    </MemoryRouter>
  );

const fillPasswordForm = ({ current = '', next = '', confirm = '' }) => {
  fireEvent.change(screen.getByLabelText('settings.current_password'), { target: { value: current } });
  fireEvent.change(screen.getByLabelText('settings.new_password'), { target: { value: next } });
  fireEvent.change(screen.getByLabelText('settings.confirm_new_password'), { target: { value: confirm } });
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Settings Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockMode = 'dark';
    mockLang = 'en';
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSettings()).not.toThrow();
    });

    it('renders the breadcrumb', () => {
      renderSettings();
      expect(screen.getByText('settings.breadcrumb')).toBeTruthy();
    });

    it('renders the Appearance section', () => {
      renderSettings();
      expect(screen.getByText('settings.appearance')).toBeTruthy();
    });

    it('renders the Notifications section', () => {
      renderSettings();
      expect(screen.getByText('settings.notifications_title')).toBeTruthy();
    });

    it('renders the Security section', () => {
      renderSettings();
      expect(screen.getByText('settings.security')).toBeTruthy();
    });

    it('renders the change password heading', () => {
      renderSettings();
      expect(screen.getByText('settings.change_password')).toBeTruthy();
    });
  });

  // ── Appearance — Theme ─────────────────────────────────────────────────────

  describe('Appearance — Theme', () => {
    it('shows the dark theme description when mode is dark', () => {
      mockMode = 'dark';
      renderSettings();
      expect(screen.getByText('settings.theme_desc_dark')).toBeTruthy();
    });

    it('shows the light theme description when mode is light', () => {
      mockMode = 'light';
      renderSettings();
      expect(screen.getByText('settings.theme_desc_light')).toBeTruthy();
    });

    it('calls toggleTheme when selecting the opposite theme', () => {
      mockMode = 'dark';
      renderSettings();
      fireEvent.click(screen.getByText('settings.theme_light'));
      expect(mockToggleTheme).toHaveBeenCalled();
    });

    it('does not call toggleTheme when selecting the already-active theme', () => {
      mockMode = 'dark';
      renderSettings();
      fireEvent.click(screen.getByText('settings.theme_dark'));
      expect(mockToggleTheme).not.toHaveBeenCalled();
    });
  });

  // ── Appearance — Language ─────────────────────────────────────────────────

  describe('Appearance — Language', () => {
    it('calls setLang with "ar" when AR is selected', () => {
      mockLang = 'en';
      renderSettings();
      fireEvent.click(screen.getByText('AR'));
      expect(mockSetLang).toHaveBeenCalledWith('ar');
    });

    it('calls setLang with "en" when EN is selected', () => {
      mockLang = 'ar';
      renderSettings();
      fireEvent.click(screen.getByText('EN'));
      expect(mockSetLang).toHaveBeenCalledWith('en');
    });
  });

  // ── Notifications ──────────────────────────────────────────────────────────

  describe('Notifications', () => {
    it('renders four notification toggles', () => {
      renderSettings();
      const switches = document.querySelectorAll('.MuiSwitch-root input');
      expect(switches.length).toBe(4);
    });

    it('all notification toggles start checked (on) by default', () => {
      renderSettings();
      const switches = document.querySelectorAll('.MuiSwitch-root input');
      switches.forEach((el) => expect(el.checked).toBe(true));
    });

    it('toggles a notification preference off when clicked', () => {
      renderSettings();
      const firstSwitch = document.querySelectorAll('.MuiSwitch-root input')[0];
      fireEvent.click(firstSwitch);
      expect(firstSwitch.checked).toBe(false);
    });

    it('renders workout reminders label and description', () => {
      renderSettings();
      expect(screen.getByText('settings.workout_reminders')).toBeTruthy();
      expect(screen.getByText('settings.workout_reminders_desc')).toBeTruthy();
    });
  });

  // ── Security — Password Change ────────────────────────────────────────────

  describe('Security — Password Change', () => {
    it('renders the three password fields', () => {
      renderSettings();
      expect(screen.getByLabelText('settings.current_password')).toBeTruthy();
      expect(screen.getByLabelText('settings.new_password')).toBeTruthy();
      expect(screen.getByLabelText('settings.confirm_new_password')).toBeTruthy();
    });

    it('shows an error toast when fields are left empty', () => {
      renderSettings();
      fireEvent.click(screen.getByText('settings.update_password'));
      expect(toast.error).toHaveBeenCalledWith('settings.password_fill_all');
    });

    it('shows an error toast when passwords do not match', () => {
      renderSettings();
      fillPasswordForm({ current: 'oldpass1', next: 'newpassword1', confirm: 'newpassword2' });
      fireEvent.click(screen.getByText('settings.update_password'));
      expect(toast.error).toHaveBeenCalledWith('settings.password_no_match');
    });

    it('shows an error toast when the new password is too short', () => {
      renderSettings();
      fillPasswordForm({ current: 'oldpass1', next: 'short1', confirm: 'short1' });
      fireEvent.click(screen.getByText('settings.update_password'));
      expect(toast.error).toHaveBeenCalledWith('settings.password_min_length');
    });

    it('shows a saving label and then a success toast after a valid submission', async () => {
      vi.useFakeTimers();
      renderSettings();
      fillPasswordForm({ current: 'oldpass1', next: 'newpassword1', confirm: 'newpassword1' });

      fireEvent.click(screen.getByText('settings.update_password'));
      expect(screen.getByText('settings.saving')).toBeTruthy();

      await act(async () => {
        vi.advanceTimersByTime(800);
      });

      expect(toast.success).toHaveBeenCalledWith('settings.password_updated');
    });

    it('resets the password form after a successful update', async () => {
      vi.useFakeTimers();
      renderSettings();
      fillPasswordForm({ current: 'oldpass1', next: 'newpassword1', confirm: 'newpassword1' });
      fireEvent.click(screen.getByText('settings.update_password'));

      await act(async () => {
        vi.advanceTimersByTime(800);
      });

      expect(screen.getByLabelText('settings.current_password').value).toBe('');
      expect(screen.getByLabelText('settings.new_password').value).toBe('');
      expect(screen.getByLabelText('settings.confirm_new_password').value).toBe('');
    });

    it('disables the save button while saving', async () => {
      vi.useFakeTimers();
      renderSettings();
      fillPasswordForm({ current: 'oldpass1', next: 'newpassword1', confirm: 'newpassword1' });
      fireEvent.click(screen.getByText('settings.update_password'));

      const button = screen.getByText('settings.saving').closest('button');
      expect(button.disabled).toBe(true);

      await act(async () => {
        vi.advanceTimersByTime(800);
      });
    });
  });

});
