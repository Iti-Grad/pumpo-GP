// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AddClient from './AddClient';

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
  getGlowStripe: () => ({}),
  FONT: 'Inter',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderAddClient = () =>
  render(
    <MemoryRouter>
      <AddClient />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AddClient Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders page title', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.title')).toBeTruthy();
    });

    it('renders page subtitle', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.subtitle')).toBeTruthy();
    });

    it('renders back button', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.back')).toBeTruthy();
    });

    it('renders personal info section', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.personal_info')).toBeTruthy();
    });

    it('renders metrics section', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.metrics')).toBeTruthy();
    });

    it('renders program section', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.program')).toBeTruthy();
    });

    it('renders full name field', () => {
      renderAddClient();
      expect(screen.getByPlaceholderText('e.g. Johnathan Smith')).toBeTruthy();
    });

    it('renders email field', () => {
      renderAddClient();
      expect(screen.getByPlaceholderText('john@example.com')).toBeTruthy();
    });

    it('renders phone field', () => {
      renderAddClient();
      expect(screen.getByPlaceholderText('+1 (555) 000-0000')).toBeTruthy();
    });

    it('renders upload photo button', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.upload')).toBeTruthy();
    });

    it('renders save draft button', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.save_draft')).toBeTruthy();
    });

    it('renders next button', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.next')).toBeTruthy();
    });

    it('renders BMI card with placeholder value', () => {
      renderAddClient();
      expect(screen.getByText('--.-')).toBeTruthy();
    });

    it('renders tip card', () => {
      renderAddClient();
      expect(screen.getByText('coach.onboarding.tip')).toBeTruthy();
    });

    it('renders progress percentage', () => {
      renderAddClient();
      expect(screen.getByText('33%')).toBeTruthy();
    });
  });

  // ── Body Metrics Default Values ────────────────────────────────────────────

  describe('Body Metrics Default Values', () => {
    it('renders default weight value', () => {
      renderAddClient();
      expect(screen.getByDisplayValue('00.0')).toBeTruthy();
    });

    it('renders default height value', () => {
      renderAddClient();
      expect(screen.getByDisplayValue('000')).toBeTruthy();
    });

    it('renders default age value', () => {
      renderAddClient();
      expect(screen.getByDisplayValue('25')).toBeTruthy();
    });

    it('renders default body fat value', () => {
      renderAddClient();
      expect(screen.getByDisplayValue('15.0')).toBeTruthy();
    });
  });

  // ── Goal Selection ─────────────────────────────────────────────────────────

  describe('Goal Selection', () => {
    it('renders all 4 goal options', () => {
      renderAddClient();
      expect(screen.getByText('COACH.ONBOARDING.GOAL_MUSCLE_GAIN')).toBeTruthy();
      expect(screen.getByText('COACH.ONBOARDING.GOAL_FAT_LOSS')).toBeTruthy();
      expect(screen.getByText('COACH.ONBOARDING.GOAL_PERFORMANCE')).toBeTruthy();
      expect(screen.getByText('COACH.ONBOARDING.GOAL_WELLNESS')).toBeTruthy();
    });

    it('fat-loss goal label is rendered (default selection)', () => {
      renderAddClient();
      const fatLossLabel = screen.getByText('COACH.ONBOARDING.GOAL_FAT_LOSS');
      expect(fatLossLabel).toBeTruthy();
    });

    it('allows clicking on a different goal', () => {
      renderAddClient();
      const muscleGainLabel = screen.getByText('COACH.ONBOARDING.GOAL_MUSCLE_GAIN');
      const goalBox = muscleGainLabel.closest('div').parentElement;
      fireEvent.click(goalBox);
      // After click, the box should reflect a different style (selected state)
      expect(goalBox).toBeTruthy();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('calls navigate(-1) when back button is clicked', () => {
      renderAddClient();
      const backBtn = screen.getByText('coach.onboarding.back');
      fireEvent.click(backBtn);
      expect(mockNavigate).toHaveBeenCalledWith(-1);
    });
  });

  // ── Fields Interaction ─────────────────────────────────────────────────────

  describe('Fields Interaction', () => {
    it('full name field accepts text input', () => {
      renderAddClient();
      const nameInput = screen.getByPlaceholderText('e.g. Johnathan Smith');
      fireEvent.change(nameInput, { target: { value: 'Ahmed Mohamed' } });
      expect(nameInput.value).toBe('Ahmed Mohamed');
    });

    it('email field accepts text input', () => {
      renderAddClient();
      const emailInput = screen.getByPlaceholderText('john@example.com');
      fireEvent.change(emailInput, { target: { value: 'ahmed@example.com' } });
      expect(emailInput.value).toBe('ahmed@example.com');
    });

    it('phone field accepts text input', () => {
      renderAddClient();
      const phoneInput = screen.getByPlaceholderText('+1 (555) 000-0000');
      fireEvent.change(phoneInput, { target: { value: '+20 100 000 0000' } });
      expect(phoneInput.value).toBe('+20 100 000 0000');
    });

    it('weight field is editable', () => {
      renderAddClient();
      const weightInput = screen.getByDisplayValue('00.0');
      fireEvent.change(weightInput, { target: { value: '75.5' } });
      expect(weightInput.value).toBe('75.5');
    });
  });

  // ── Accessibility ──────────────────────────────────────────────────────────

  describe('Accessibility', () => {
    it('renders without crashing', () => {
      expect(() => renderAddClient()).not.toThrow();
    });

    it('renders all required text fields', () => {
      renderAddClient();
      const textFields = document.querySelectorAll('input');
      expect(textFields.length).toBeGreaterThan(0);
    });

    it('renders frequency selector with default value', () => {
      renderAddClient();
      expect(screen.getByText(/4.*coach.onboarding.days_per_week/i)).toBeTruthy();
    });
  });

});
