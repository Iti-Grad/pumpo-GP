// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CoachCard from './CoachCard';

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

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCard = (coach) =>
  render(
    <MemoryRouter>
      <CoachCard coach={coach} />
    </MemoryRouter>
  );

const mockCoach = (overrides = {}) => ({
  _id: 'coach-123',
  fullName: 'Sara Ahmed',
  fitnessGoal: 'Weight Loss',
  clientCount: 24,
  avatar: null,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CoachCard', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsRTL = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCard(mockCoach())).not.toThrow();
    });

    it('renders the coach full name', () => {
      renderCard(mockCoach({ fullName: 'Sara Ahmed' }));
      expect(screen.getByText('Sara Ahmed')).toBeTruthy();
    });

    it('falls back to username when fullName is missing', () => {
      renderCard(mockCoach({ fullName: null, username: 'sara_coach' }));
      expect(screen.getByText('sara_coach')).toBeTruthy();
    });

    it('falls back to "Coach" when both fullName and username are missing', () => {
      renderCard(mockCoach({ fullName: null, username: null }));
      expect(screen.getByText('Coach')).toBeTruthy();
    });

    it('renders the "professional coach" label', () => {
      renderCard(mockCoach());
      expect(screen.getByText('coaches.professional_coach')).toBeTruthy();
    });

    it('renders the client count with the clients label', () => {
      renderCard(mockCoach({ clientCount: 24 }));
      expect(screen.getByText('24 coaches.clients')).toBeTruthy();
    });

    it('defaults the client count to 0 when missing', () => {
      renderCard(mockCoach({ clientCount: undefined }));
      expect(screen.getByText('0 coaches.clients')).toBeTruthy();
    });
  });

  // ── Specialty Chip ─────────────────────────────────────────────────────────

  describe('Specialty Chip', () => {
    it('renders the specialty chip when fitnessGoal is present', () => {
      renderCard(mockCoach({ fitnessGoal: 'Strength Training' }));
      expect(screen.getByText('Strength Training')).toBeTruthy();
    });

    it('does not render a specialty chip when fitnessGoal is missing', () => {
      renderCard(mockCoach({ fitnessGoal: null }));
      expect(document.querySelector('.MuiChip-root')).toBeNull();
    });
  });

  // ── Avatar ─────────────────────────────────────────────────────────────────

  describe('Avatar', () => {
    it('uses the provided avatar when present', () => {
      renderCard(mockCoach({ fullName: 'Sara Ahmed', avatar: 'https://example.com/sara.jpg' }));
      const img = screen.getByAltText('Sara Ahmed');
      expect(img.getAttribute('src')).toBe('https://example.com/sara.jpg');
    });

    it('generates a placeholder avatar when none is provided', () => {
      renderCard(mockCoach({ fullName: 'Sara Ahmed', avatar: null, _id: 'coach-abc123' }));
      const img = screen.getByAltText('Sara Ahmed');
      expect(img.getAttribute('src')).toMatch(/^https:\/\/randomuser\.me\/api\/portraits\//);
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('navigates to the coach profile when the card is clicked', () => {
      renderCard(mockCoach({ _id: 'coach-42' }));
      fireEvent.click(screen.getByText('Sara Ahmed'));
      expect(mockNavigate).toHaveBeenCalledWith('/coaches/coach-42');
    });

    it('navigates to the coach profile when the arrow button is clicked', () => {
      renderCard(mockCoach({ _id: 'coach-42' }));
      const arrowIcon = document.querySelector('svg[data-testid="ArrowForwardIcon"]');
      fireEvent.click(arrowIcon.closest('.arrow-btn') || arrowIcon.parentElement);
      expect(mockNavigate).toHaveBeenCalledWith('/coaches/coach-42');
    });

    it('does not double-navigate when the arrow button is clicked (event does not bubble to the card)', () => {
      renderCard(mockCoach({ _id: 'coach-42' }));
      const arrowIcon = document.querySelector('svg[data-testid="ArrowForwardIcon"]');
      fireEvent.click(arrowIcon.parentElement);
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });
  });

  // ── RTL Arrow Direction ────────────────────────────────────────────────────

  describe('RTL Arrow Direction', () => {
    it('shows the forward arrow icon in LTR mode', () => {
      mockIsRTL = false;
      renderCard(mockCoach());
      expect(document.querySelector('svg[data-testid="ArrowForwardIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="ArrowBackIcon"]')).toBeNull();
    });

    it('shows the back arrow icon in RTL mode', () => {
      mockIsRTL = true;
      renderCard(mockCoach());
      expect(document.querySelector('svg[data-testid="ArrowBackIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="ArrowForwardIcon"]')).toBeNull();
    });
  });

});
