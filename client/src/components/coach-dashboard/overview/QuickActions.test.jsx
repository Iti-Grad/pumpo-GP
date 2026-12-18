// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import QuickActions from './QuickActions';

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderActions = (actions = []) => render(<QuickActions actions={actions} />);

const mockAction = (overrides = {}) => ({
  label: 'add client',
  onClick: vi.fn(),
  variant: 'outlined',
  icon: null,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('QuickActions', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderActions([mockAction()])).not.toThrow();
    });

    it('renders a button for each action', () => {
      renderActions([
        mockAction({ label: 'add client' }),
        mockAction({ label: 'view reports' }),
      ]);
      expect(screen.getByText('ADD CLIENT')).toBeTruthy();
      expect(screen.getByText('VIEW REPORTS')).toBeTruthy();
    });

    it('renders the action label in uppercase', () => {
      renderActions([mockAction({ label: 'send message' })]);
      expect(screen.getByText('SEND MESSAGE')).toBeTruthy();
      expect(screen.queryByText('send message')).toBeNull();
    });

    it('renders nothing when actions is empty', () => {
      const { container } = renderActions([]);
      expect(container.querySelectorAll('button').length).toBe(0);
    });
  });

  // ── Interaction ────────────────────────────────────────────────────────────

  describe('Interaction', () => {
    it('calls the action onClick handler when clicked', () => {
      const onClick = vi.fn();
      renderActions([mockAction({ label: 'add client', onClick })]);
      fireEvent.click(screen.getByText('ADD CLIENT'));
      expect(onClick).toHaveBeenCalled();
    });

    it('calls the correct handler when multiple actions are present', () => {
      const onClickA = vi.fn();
      const onClickB = vi.fn();
      renderActions([
        mockAction({ label: 'action a', onClick: onClickA }),
        mockAction({ label: 'action b', onClick: onClickB }),
      ]);
      fireEvent.click(screen.getByText('ACTION B'));
      expect(onClickB).toHaveBeenCalled();
      expect(onClickA).not.toHaveBeenCalled();
    });
  });

  // ── Variant Styling ────────────────────────────────────────────────────────

  describe('Variant Styling', () => {
    it('renders a contained button when variant is "contained"', () => {
      renderActions([mockAction({ label: 'primary action', variant: 'contained' })]);
      const button = screen.getByText('PRIMARY ACTION').closest('button');
      expect(button.className).toContain('MuiButton-contained');
    });

    it('renders an outlined button by default', () => {
      renderActions([mockAction({ label: 'secondary action', variant: undefined })]);
      const button = screen.getByText('SECONDARY ACTION').closest('button');
      expect(button.className).toContain('MuiButton-outlined');
    });

    it('renders an outlined button when variant is explicitly "outlined"', () => {
      renderActions([mockAction({ label: 'secondary action', variant: 'outlined' })]);
      const button = screen.getByText('SECONDARY ACTION').closest('button');
      expect(button.className).toContain('MuiButton-outlined');
    });
  });

});
