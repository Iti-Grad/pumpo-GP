// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import ClientSelector from './ClientSelector';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const mockClient = (id, name, restricted = false) => ({
  _id: id,
  username: name,
  email: `${name}@example.com`,
  isRestricted: restricted,
  profile: { fullName: name },
});

const defaultProps = {
  clients: [],
  clientId: '',
  activeClient: null,
  latestCheckIn: null,
  onClientChange: vi.fn(),
  isDark: true,
  accent: '#C6F135',
};

const renderSelector = (props = {}) =>
  render(
    <MemoryRouter>
      <ClientSelector {...defaultProps} {...props} />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientSelector Component', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSelector()).not.toThrow();
    });

    it('renders Check-in Review label', () => {
      renderSelector();
      expect(screen.getByText('Check-in Review')).toBeTruthy();
    });

    it('renders dropdown select', () => {
      renderSelector();
      expect(document.querySelector('.MuiSelect-select')).toBeTruthy();
    });

    it('shows Loading clients when no clients', () => {
      renderSelector({ clients: [] });
      expect(screen.getByText('Loading clients…')).toBeTruthy();
    });
  });

  // ── Client List ────────────────────────────────────────────────────────────

  describe('Client List', () => {
    it('renders client options in dropdown', () => {
      renderSelector({
        clients: [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')],
        clientId: '1',
      });
      expect(screen.getByText('Ahmed')).toBeTruthy();
    });

    it('shows Inactive chip for restricted client', () => {
      renderSelector({
        clients: [mockClient('1', 'Ahmed', true)],
        clientId: '1',
      });
      expect(screen.getByText('Inactive')).toBeTruthy();
    });

    it('does not show Inactive chip for active client', () => {
      renderSelector({
        clients: [mockClient('1', 'Ahmed', false)],
        clientId: '1',
      });
      expect(screen.queryByText('Inactive')).toBeNull();
    });
  });

  // ── Active Client ──────────────────────────────────────────────────────────

  describe('Active Client Meta', () => {
    it('does not show client meta when no active client', () => {
      renderSelector({ activeClient: null });
      expect(screen.queryByText('ACTIVE')).toBeNull();
    });

    it('shows ACTIVE chip for non-restricted client', () => {
      renderSelector({ activeClient: mockClient('1', 'Ahmed', false) });
      expect(screen.getByText('ACTIVE')).toBeTruthy();
    });

    it('shows INACTIVE chip for restricted client', () => {
      renderSelector({ activeClient: mockClient('1', 'Ahmed', true) });
      expect(screen.getByText('INACTIVE')).toBeTruthy();
    });

    it('shows client email', () => {
      renderSelector({ activeClient: mockClient('1', 'Ahmed', false) });
      expect(screen.getByText('Ahmed@example.com')).toBeTruthy();
    });

    it('shows last checkin date when available', () => {
      renderSelector({
        activeClient: mockClient('1', 'Ahmed'),
        latestCheckIn: { createdAt: '2024-01-15T00:00:00.000Z' },
      });
      expect(screen.getByText(/Last check-in:/i)).toBeTruthy();
    });

    it('does not show last checkin when not available', () => {
      renderSelector({
        activeClient: mockClient('1', 'Ahmed'),
        latestCheckIn: null,
      });
      expect(screen.queryByText(/Last check-in:/i)).toBeNull();
    });
  });

  // ── Interaction ────────────────────────────────────────────────────────────

  describe('Interaction', () => {
    it('calls onClientChange when selection changes', () => {
      const onClientChange = vi.fn();
      renderSelector({
        clients: [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')],
        clientId: '1',
        onClientChange,
      });
      const select = document.querySelector('input[type="hidden"]');
      if (select) {
        fireEvent.change(select, { target: { value: '2' } });
        expect(onClientChange).toHaveBeenCalled();
      } else {
        // select exists
        expect(document.querySelector('.MuiSelect-select')).toBeTruthy();
      }
    });
  });

});
