// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import DashboardSection from './DashboardSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ isRTL: false }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = (props = {}) =>
  render(
    <DashboardSection title="Recent Activity" {...props}>
      <div data-testid="section-content">Content goes here</div>
    </DashboardSection>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DashboardSection', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the title', () => {
      renderSection({ title: 'Recent Activity' });
      expect(screen.getByText('Recent Activity')).toBeTruthy();
    });

    it('renders the children content', () => {
      renderSection();
      expect(screen.getByTestId('section-content')).toBeTruthy();
      expect(screen.getByText('Content goes here')).toBeTruthy();
    });

    it('does not render an action button when actionLabel is not provided', () => {
      renderSection();
      const buttons = screen.queryAllByRole('button');
      expect(buttons.length).toBe(0);
    });

    it('renders the action button when actionLabel is provided', () => {
      renderSection({ actionLabel: 'view all' });
      expect(screen.getByText('VIEW ALL')).toBeTruthy();
    });

    it('renders the action label in uppercase', () => {
      renderSection({ actionLabel: 'see more' });
      expect(screen.getByText('SEE MORE')).toBeTruthy();
      expect(screen.queryByText('see more')).toBeNull();
    });
  });

  // ── Interaction ────────────────────────────────────────────────────────────

  describe('Interaction', () => {
    it('calls onActionClick when the action button is clicked', () => {
      const onActionClick = vi.fn();
      renderSection({ actionLabel: 'view all', onActionClick });
      fireEvent.click(screen.getByText('VIEW ALL'));
      expect(onActionClick).toHaveBeenCalled();
    });
  });

});
