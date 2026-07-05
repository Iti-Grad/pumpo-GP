// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ProgressPhotos from './ProgressPhotos';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t }),
  };
});

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  progressPhotos: [],
  clientName: 'John Doe',
  isDark: true,
  accent: '#C6F135',
};

const renderProgressPhotos = (props = {}) =>
  render(<ProgressPhotos {...defaultProps} {...props} />);

const mockPhotoEntry = (overrides = {}) => ({
  frontImage: 'https://example.com/front.jpg',
  sideImage: 'https://example.com/side.jpg',
  backImage: 'https://example.com/back.jpg',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ProgressPhotos', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderProgressPhotos()).not.toThrow();
    });

    it('renders the section label', () => {
      renderProgressPhotos();
      expect(screen.getByText('coach.checkins.photos')).toBeTruthy();
    });

    it('renders the three view toggle buttons', () => {
      renderProgressPhotos();
      expect(screen.getByText('coach.checkins.front')).toBeTruthy();
      expect(screen.getByText('coach.checkins.side')).toBeTruthy();
      expect(screen.getByText('coach.checkins.back')).toBeTruthy();
    });
  });

  // ── Photo Display ──────────────────────────────────────────────────────────

  describe('Photo Display', () => {
    it('shows the front image by default when photos exist', () => {
      renderProgressPhotos({ progressPhotos: [mockPhotoEntry()] });
      const img = screen.getByAltText('front progress photo');
      expect(img.getAttribute('src')).toBe('https://example.com/front.jpg');
    });

    it('switches to the side image when the side view is selected', () => {
      renderProgressPhotos({ progressPhotos: [mockPhotoEntry()] });
      fireEvent.click(screen.getByText('coach.checkins.side'));
      const img = screen.getByAltText('side progress photo');
      expect(img.getAttribute('src')).toBe('https://example.com/side.jpg');
    });

    it('switches to the back image when the back view is selected', () => {
      renderProgressPhotos({ progressPhotos: [mockPhotoEntry()] });
      fireEvent.click(screen.getByText('coach.checkins.back'));
      const img = screen.getByAltText('back progress photo');
      expect(img.getAttribute('src')).toBe('https://example.com/back.jpg');
    });

    it('uses the most recent (first) entry in progressPhotos', () => {
      renderProgressPhotos({
        progressPhotos: [
          mockPhotoEntry({ frontImage: 'https://example.com/newest.jpg' }),
          mockPhotoEntry({ frontImage: 'https://example.com/older.jpg' }),
        ],
      });
      const img = screen.getByAltText('front progress photo');
      expect(img.getAttribute('src')).toBe('https://example.com/newest.jpg');
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows the "no progress photos" message when there are no photos', () => {
      renderProgressPhotos({ progressPhotos: [] });
      expect(screen.getByText('NO PROGRESS PHOTOS')).toBeTruthy();
    });

    it('does not render an image when there are no photos', () => {
      renderProgressPhotos({ progressPhotos: [] });
      expect(screen.queryByAltText('front progress photo')).toBeNull();
    });

    it('shows the client name in the empty state message', () => {
      renderProgressPhotos({ progressPhotos: [], clientName: 'Jane Smith' });
      expect(screen.getByText(/Jane Smith hasn't submitted any progress photos yet\./)).toBeTruthy();
    });

    it('falls back to "This client" when clientName is missing', () => {
      renderProgressPhotos({ progressPhotos: [], clientName: null });
      expect(screen.getByText(/This client hasn't submitted any progress photos yet\./)).toBeTruthy();
    });

    it('falls back to "This client" when clientName is "—"', () => {
      renderProgressPhotos({ progressPhotos: [], clientName: '—' });
      expect(screen.getByText(/This client hasn't submitted any progress photos yet\./)).toBeTruthy();
    });

    it('shows client initials in the avatar when a name is present', () => {
      renderProgressPhotos({ progressPhotos: [], clientName: 'John Doe' });
      expect(screen.getByText('JD')).toBeTruthy();
    });

    it('still shows the empty state when photos array has an entry but the selected view image is missing', () => {
      renderProgressPhotos({ progressPhotos: [mockPhotoEntry({ frontImage: undefined })] });
      expect(screen.getByText('NO PROGRESS PHOTOS')).toBeTruthy();
    });
  });

});
