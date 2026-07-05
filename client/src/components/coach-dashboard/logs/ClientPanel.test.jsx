// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ClientPanel from './ClientPanel';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  clients: [],
  selectedClient: null,
  onSelect: vi.fn(),
  search: '',
  onSearch: vi.fn(),
  isDark: true,
  accent: '#C6F135',
  isRTL: false,
  t,
};

const renderPanel = (props = {}) =>
  render(<ClientPanel {...defaultProps} {...props} />);

const mockClient = (id, overrides = {}) => ({
  _id: id,
  username: `client${id}`,
  email: `client${id}@example.com`,
  profile: { fullName: `Client ${id}` },
  isRestricted: false,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientPanel', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderPanel()).not.toThrow();
    });

    it('renders the "All Clients" label', () => {
      renderPanel();
      expect(screen.getByText('coach.logs.all_clients')).toBeTruthy();
    });

    it('renders the search input with the correct placeholder', () => {
      renderPanel();
      expect(screen.getByPlaceholderText('coach.clients.search')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeleton placeholders when clients is empty', () => {
      renderPanel({ clients: [] });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders exactly 4 skeleton rows when empty', () => {
      renderPanel({ clients: [] });
      // each skeleton row has 3 Skeleton elements (avatar + 2 text lines)
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBe(12);
    });
  });

  // ── Client List ────────────────────────────────────────────────────────────

  describe('Client List', () => {
    it('renders a row for each client', () => {
      renderPanel({ clients: [mockClient('1'), mockClient('2')] });
      expect(screen.getByText('Client 1')).toBeTruthy();
      expect(screen.getByText('Client 2')).toBeTruthy();
    });

    it('falls back to username, then email, then "—" for the display name', () => {
      renderPanel({
        clients: [
          mockClient('1', { profile: {}, username: 'usernameOnly' }),
          mockClient('2', { profile: {}, username: undefined, email: 'emailonly@example.com' }),
        ],
      });
      expect(screen.getByText('usernameOnly')).toBeTruthy();
      expect(screen.getByText('emailonly@example.com')).toBeTruthy();
    });

    it('renders initials in the avatar', () => {
      renderPanel({ clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })] });
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('shows the active status label for a non-restricted client', () => {
      renderPanel({ clients: [mockClient('1', { isRestricted: false })] });
      expect(screen.getByText('coach.clients.status_active')).toBeTruthy();
    });

    it('shows the inactive status label for a restricted client', () => {
      renderPanel({ clients: [mockClient('1', { isRestricted: true })] });
      expect(screen.getByText('coach.clients.status_inactive')).toBeTruthy();
    });

    it('calls onSelect with the client when a row is clicked', () => {
      const onSelect = vi.fn();
      const client = mockClient('1', { profile: { fullName: 'Alice Smith' } });
      renderPanel({ clients: [client], onSelect });
      fireEvent.click(screen.getByText('Alice Smith'));
      expect(onSelect).toHaveBeenCalledWith(client);
    });
  });

  // ── Search Filtering ───────────────────────────────────────────────────────

  describe('Search Filtering', () => {
    it('calls onSearch when typing in the search box', () => {
      const onSearch = vi.fn();
      renderPanel({ onSearch });
      fireEvent.change(screen.getByPlaceholderText('coach.clients.search'), { target: { value: 'ali' } });
      expect(onSearch).toHaveBeenCalledWith('ali');
    });

    it('filters clients by name using the search prop', () => {
      renderPanel({
        clients: [
          mockClient('1', { profile: { fullName: 'Alice Smith' } }),
          mockClient('2', { profile: { fullName: 'Bob Jones' } }),
        ],
        search: 'ali',
      });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
      expect(screen.queryByText('Bob Jones')).toBeNull();
    });

    it('is case-insensitive when filtering', () => {
      renderPanel({
        clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })],
        search: 'ALICE',
      });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
    });

    it('shows no client rows when the search matches nothing', () => {
      renderPanel({
        clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })],
        search: 'zzz',
      });
      expect(screen.queryByText('Alice Smith')).toBeNull();
    });
  });

});
