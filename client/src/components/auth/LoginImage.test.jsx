// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LoginImage from './LoginImage';

// ─── Mocks ────────────────────────────────────────────────────────────────────

let mockMode = 'dark';

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: mockMode }),
}));

vi.mock('../../assets/athlete.webp', () => ({
  default: 'athlete-dark.webp',
}));

vi.mock('../../assets/athlete-light.webp', () => ({
  default: 'athlete-light.webp',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderLoginImage = () =>
  render(
    <MemoryRouter>
      <LoginImage />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('LoginImage', () => {

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      mockMode = 'dark';
      expect(() => renderLoginImage()).not.toThrow();
    });

    it('renders the athlete image', () => {
      mockMode = 'dark';
      renderLoginImage();
      expect(screen.getByAltText('athlete')).toBeTruthy();
    });

    it('renders the "Pumpo" brand link', () => {
      mockMode = 'dark';
      renderLoginImage();
      expect(screen.getByText('Pumpo')).toBeTruthy();
    });

    it('renders the tagline', () => {
      mockMode = 'dark';
      renderLoginImage();
      expect(screen.getByText('YOUR FITNESS JOURNEY STARTS HERE')).toBeTruthy();
    });
  });

  // ── Theme-dependent Image ──────────────────────────────────────────────────

  describe('Theme-dependent Image', () => {
    it('uses the dark athlete image when mode is dark', () => {
      mockMode = 'dark';
      renderLoginImage();
      expect(screen.getByAltText('athlete').getAttribute('src')).toBe('athlete-dark.webp');
    });

    it('uses the light athlete image when mode is light', () => {
      mockMode = 'light';
      renderLoginImage();
      expect(screen.getByAltText('athlete').getAttribute('src')).toBe('athlete-light.webp');
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('links the "Pumpo" brand to /landing', () => {
      mockMode = 'dark';
      renderLoginImage();
      const link = screen.getByText('Pumpo').closest('a');
      expect(link.getAttribute('href')).toBe('/landing');
    });
  });

});
