import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Register from './Register';

// ─── Mocks ────────────────────────────────────────────────────────────────────

// mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// mock useRegister hook
const mockHandleSubmit = vi.fn((fn) => (e) => { e?.preventDefault?.(); fn({}); });
const mockOnSubmit = vi.fn();
const mockControl = {};
const mockErrors = {};

vi.mock('../../hooks/auth/useRegister', () => ({
  useRegister: () => ({
    control: mockControl,
    handleSubmit: mockHandleSubmit,
    errors: mockErrors,
    onSubmit: mockOnSubmit,
  }),
}));

// mock useLanguage
vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    isRTL: false,
  }),
}));

// mock UI components
vi.mock('../../components/ui/SocialButtons', () => ({ default: () => <div data-testid="social-buttons" /> }));
vi.mock('../../components/ui/LanguageSwitcher', () => ({ default: () => <div data-testid="lang-switcher" /> }));
vi.mock('../../components/ui/ThemeSwitcher', () => ({ default: () => <div data-testid="theme-switcher" /> }));
vi.mock('../../components/ui/PasswordField', () => ({
  default: ({ label, name }) => <input aria-label={label} data-testid={`password-field-${name}`} />,
}));

// mock react-hook-form Controller
vi.mock('react-hook-form', () => ({
  Controller: ({ render, name }) =>
    render({ field: { name, value: '', onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() } }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Register Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('يعرض شعار Pumpo', () => {
      renderRegister();
      expect(screen.getByText('Pumpo')).toBeInTheDocument();
    });

    it('يعرض عنوان الصفحة (register_title)', () => {
      renderRegister();
      expect(screen.getByText('register_title')).toBeInTheDocument();
    });

    it('يعرض الـ subtitle (register_subtitle)', () => {
      renderRegister();
      expect(screen.getByText('register_subtitle')).toBeInTheDocument();
    });

    it('يعرض حقل الاسم', () => {
      renderRegister();
      expect(screen.getByPlaceholderText('placeholders.full_name')).toBeInTheDocument();
    });

    it('يعرض حقل الإيميل', () => {
      renderRegister();
      expect(screen.getByPlaceholderText('placeholders.email')).toBeInTheDocument();
    });

    it('يعرض حقل الباسورد', () => {
      renderRegister();
      expect(screen.getByTestId('password-field-password')).toBeInTheDocument();
    });

    it('يعرض حقل تأكيد الباسورد', () => {
      renderRegister();
      expect(screen.getByTestId('password-field-confirmPassword')).toBeInTheDocument();
    });

    it('يعرض زرار إنشاء الحساب', () => {
      renderRegister();
      expect(screen.getByRole('button', { name: 'buttons.create_account' })).toBeInTheDocument();
    });

    it('يعرض الـ social buttons', () => {
      renderRegister();
      expect(screen.getByTestId('social-buttons')).toBeInTheDocument();
    });

    it('يعرض لينك تسجيل الدخول', () => {
      renderRegister();
      expect(screen.getByRole('link', { name: 'auth.login_now_link' })).toBeInTheDocument();
    });

    it('يعرض الـ language switcher', () => {
      renderRegister();
      expect(screen.getByTestId('lang-switcher')).toBeInTheDocument();
    });

    it('يعرض الـ theme switcher', () => {
      renderRegister();
      expect(screen.getByTestId('theme-switcher')).toBeInTheDocument();
    });

    it('يعرض زرار الرجوع للـ HOME', () => {
      renderRegister();
      expect(screen.getByText('HOME')).toBeInTheDocument();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('يروح لـ /landing لما يضغط على زرار HOME', async () => {
      renderRegister();
      const homeBtn = screen.getByText('HOME');
      await userEvent.click(homeBtn);
      expect(mockNavigate).toHaveBeenCalledWith('/landing');
    });

    it('لينك تسجيل الدخول بيودي لـ /login', () => {
      renderRegister();
      const loginLink = screen.getByRole('link', { name: 'auth.login_now_link' });
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('شعار Pumpo بيودي لـ /landing', () => {
      renderRegister();
      const pumpoLink = screen.getByText('Pumpo');
      expect(pumpoLink).toHaveAttribute('href', '/landing');
    });
  });

  // ── Form Submission ────────────────────────────────────────────────────────

  describe('Form Submission', () => {
    it('يستدعي onSubmit لما يضغط على زرار إنشاء الحساب', async () => {
      renderRegister();
      const submitBtn = screen.getByRole('button', { name: 'buttons.create_account' });
      await userEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockHandleSubmit).toHaveBeenCalled();
      });
    });

    it('يستدعي handleSubmit(onSubmit) عند submit الفورم', async () => {
      renderRegister();
      const form = screen.getByRole('button', { name: 'buttons.create_account' }).closest('form');
      fireEvent.submit(form);
      await waitFor(() => {
        expect(mockHandleSubmit).toHaveBeenCalledWith(mockOnSubmit);
      });
    });
  });

  // ── Fields Interaction ─────────────────────────────────────────────────────

  describe('Fields Interaction', () => {
    it('حقل الاسم موجود وقابل للتفاعل', () => {
      renderRegister();
      const nameInput = screen.getByPlaceholderText('placeholders.full_name');
      expect(nameInput).toBeInTheDocument();
      expect(nameInput).not.toBeDisabled();
      expect(nameInput).toHaveAttribute('placeholder', 'placeholders.full_name');
    });

    it('حقل الإيميل موجود وقابل للتفاعل', () => {
      renderRegister();
      const emailInput = screen.getByPlaceholderText('placeholders.email');
      expect(emailInput).toBeInTheDocument();
      expect(emailInput).not.toBeDisabled();
      expect(emailInput).toHaveAttribute('placeholder', 'placeholders.email');
    });
  });

  // ── Validation Errors ──────────────────────────────────────────────────────

  describe('Validation Errors', () => {
    it('يتحقق إن حقل الإيميل موجود لاستقبال الـ errors', () => {
      renderRegister();
      expect(screen.getByPlaceholderText('placeholders.email')).toBeInTheDocument();
    });

    it('يتحقق إن حقل الاسم موجود لاستقبال الـ errors', () => {
      renderRegister();
      expect(screen.getByPlaceholderText('placeholders.full_name')).toBeInTheDocument();
    });
  });

  // ── Accessibility ──────────────────────────────────────────────────────────

  describe('Accessibility', () => {
    it('زرار الـ submit من نوع submit', () => {
      renderRegister();
      const btn = screen.getByRole('button', { name: 'buttons.create_account' });
      expect(btn).toHaveAttribute('type', 'submit');
    });

    it('الفورم موجود في الصفحة', () => {
      renderRegister();
      expect(document.querySelector('form')).toBeInTheDocument();
    });

    it('حقلي الباسورد وتأكيد الباسورد موجودين', () => {
      renderRegister();
      expect(screen.getByTestId('password-field-password')).toBeInTheDocument();
      expect(screen.getByTestId('password-field-confirmPassword')).toBeInTheDocument();
    });
  });

});
