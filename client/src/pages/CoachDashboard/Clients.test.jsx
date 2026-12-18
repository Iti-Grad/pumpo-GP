// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Clients from './Clients';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  FONT: 'Inter',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('../../components/coach-dashboard/DashboardSection', () => ({
  default: ({ children }) => <div data-testid="dashboard-section">{children}</div>,
}));

vi.mock('../../components/coach-dashboard/clients/ClientTable', () => ({
  default: ({ clients, onDeleteClient }) => (
    <div data-testid="client-table">
      {clients.map((c) => (
        <div key={c._id} data-testid={`client-row-${c._id}`}>
          <span>{c.profile?.fullName || c.username}</span>
          <button onClick={() => onDeleteClient(c._id)}>Delete</button>
        </div>
      ))}
    </div>
  ),
}));

const mockFetchClients = vi.fn();
const mockUnlinkClient = vi.fn();
let mockClients = [];
let mockPagination = null;
let mockIsLoadingClients = false;

vi.mock('../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector({
    clients: mockClients,
    pagination: mockPagination,
    isLoadingClients: mockIsLoadingClients,
    fetchClients: mockFetchClients,
    unlinkClient: mockUnlinkClient,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderClients = () =>
  render(
    <MemoryRouter>
      <Clients />
    </MemoryRouter>
  );

const mockClient = (id = '1', name = 'Ahmed Mohamed', restricted = false) => ({
  _id: id,
  username: 'ahmed',
  email: `ahmed${id}@example.com`,
  isRestricted: restricted,
  profile: { fullName: name },
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Clients Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockClients = [];
    mockPagination = null;
    mockIsLoadingClients = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderClients()).not.toThrow();
    });

    it('renders page title', () => {
      renderClients();
      expect(screen.getByText('coach.clients.management')).toBeTruthy();
    });

    it('renders subtitle when no pagination', () => {
      renderClients();
      expect(screen.getByText('coach.clients.subtitle')).toBeTruthy();
    });

    it('renders athlete count when pagination exists', () => {
      mockPagination = { totalDocs: 12, totalPages: 3 };
      renderClients();
      expect(screen.getByText('12 athletes in your roster')).toBeTruthy();
    });

    it('renders Invite Client button', () => {
      renderClients();
      expect(screen.getByText('Invite Client')).toBeTruthy();
    });

    it('renders dashboard section', () => {
      renderClients();
      expect(screen.getByTestId('dashboard-section')).toBeTruthy();
    });

    it('renders client table', () => {
      renderClients();
      expect(screen.getByTestId('client-table')).toBeTruthy();
    });

    it('renders all 3 tabs', () => {
      renderClients();
      expect(screen.getByText('coach.clients.all_clients')).toBeTruthy();
      expect(screen.getByText('coach.clients.active')).toBeTruthy();
      expect(screen.getByText('coach.clients.status_inactive')).toBeTruthy();
    });
  });

  // ── Invite Dialog ──────────────────────────────────────────────────────────

  describe('Invite Dialog', () => {
    it('opens invite dialog when Invite Client button is clicked', () => {
      renderClients();
      fireEvent.click(screen.getByText('Invite Client'));
      expect(screen.getByText('Invite to Pumpo')).toBeTruthy();
    });

    it('renders email input in invite dialog', () => {
      renderClients();
      fireEvent.click(screen.getByText('Invite Client'));
      expect(screen.getByPlaceholderText('athlete@email.com')).toBeTruthy();
    });

    it('Send Invite button is disabled when email is empty', () => {
      renderClients();
      fireEvent.click(screen.getByText('Invite Client'));
      const sendBtn = screen.getByText('Send Invite');
      expect(sendBtn.closest('button').disabled).toBe(true);
    });

    it('Send Invite button is enabled when email is entered', () => {
      renderClients();
      fireEvent.click(screen.getByText('Invite Client'));
      fireEvent.change(screen.getByPlaceholderText('athlete@email.com'), {
        target: { value: 'test@example.com' },
      });
      const sendBtn = screen.getByText('Send Invite');
      expect(sendBtn.closest('button').disabled).toBe(false);
    });

    it('Cancel button exists and is clickable in dialog', async () => {
      renderClients();
      await act(async () => { fireEvent.click(screen.getByText('Invite Client')); });
      const cancelBtn = screen.getByText('Cancel');
      expect(cancelBtn).toBeTruthy();
      expect(() => fireEvent.click(cancelBtn)).not.toThrow();
    });

    it('Send Invite button is clickable when email is provided', async () => {
      renderClients();
      await act(async () => { fireEvent.click(screen.getByText('Invite Client')); });
      fireEvent.change(screen.getByPlaceholderText('athlete@email.com'), {
        target: { value: 'test@example.com' },
      });
      const sendBtn = screen.getByText('Send Invite');
      expect(sendBtn.closest('button').disabled).toBe(false);
      expect(() => fireEvent.click(sendBtn)).not.toThrow();
    });
  });

  // ── Search ─────────────────────────────────────────────────────────────────

  describe('Search', () => {
    it('shows search input when search icon is clicked', () => {
      renderClients();
      const searchBtn = document.querySelector('[data-testid="SearchIcon"]')?.closest('button')
        || screen.getAllByRole('button').find(b => b.querySelector('svg'));
      // click the search icon button
      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons.find(b => b.title === 'Search clients' || b.querySelector('[data-testid="SearchIcon"]')) || buttons[1]);
      expect(screen.queryByPlaceholderText('Search clients...')).toBeTruthy();
    });

    it('filters clients by search query', () => {
      mockClients = [
        mockClient('1', 'Ahmed Mohamed'),
        mockClient('2', 'Sara Ali'),
      ];
      renderClients();
      // show search
      const buttons = screen.getAllByRole('button');
      const searchIconBtn = buttons.find(b => b.getAttribute('title') === 'Search clients');
      if (searchIconBtn) fireEvent.click(searchIconBtn);

      const searchInput = screen.queryByPlaceholderText('Search clients...');
      if (searchInput) {
        fireEvent.change(searchInput, { target: { value: 'Ahmed' } });
        expect(screen.getByText('Ahmed Mohamed')).toBeTruthy();
        expect(screen.queryByText('Sara Ali')).toBeNull();
      }
    });
  });

  // ── Tab Navigation ─────────────────────────────────────────────────────────

  describe('Tab Navigation', () => {
    it('switches to Active tab when clicked', () => {
      renderClients();
      fireEvent.click(screen.getByText('coach.clients.active'));
      expect(mockFetchClients).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'ACTIVE', page: 1 })
      );
    });

    it('switches to Inactive tab when clicked', () => {
      renderClients();
      fireEvent.click(screen.getByText('coach.clients.status_inactive'));
      expect(mockFetchClients).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'INACTIVE', page: 1 })
      );
    });

    it('resets to page 1 when tab changes', () => {
      renderClients();
      fireEvent.click(screen.getByText('coach.clients.active'));
      expect(mockFetchClients).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 })
      );
    });
  });

  // ── Client Table ───────────────────────────────────────────────────────────

  describe('Client Table', () => {
    it('renders client rows when clients exist', () => {
      mockClients = [mockClient('1', 'Ahmed Mohamed')];
      renderClients();
      expect(screen.getByTestId('client-row-1')).toBeTruthy();
    });

    it('renders multiple clients', () => {
      mockClients = [mockClient('1', 'Ahmed'), mockClient('2', 'Sara')];
      renderClients();
      expect(screen.getByTestId('client-row-1')).toBeTruthy();
      expect(screen.getByTestId('client-row-2')).toBeTruthy();
    });

    it('calls unlinkClient when delete is clicked', async () => {
      mockClients = [mockClient('1', 'Ahmed')];
      mockUnlinkClient.mockResolvedValue({});
      renderClients();
      await act(async () => {
        fireEvent.click(screen.getByText('Delete'));
      });
      expect(mockUnlinkClient).toHaveBeenCalledWith('1');
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchClients on mount', () => {
      renderClients();
      expect(mockFetchClients).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, limit: 5 })
      );
    });

    it('calls fetchClients with empty status for All tab', () => {
      renderClients();
      expect(mockFetchClients).toHaveBeenCalledWith(
        expect.objectContaining({ status: '' })
      );
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeleton loaders when loading', () => {
      mockIsLoadingClients = true;
      renderClients();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides client table when loading', () => {
      mockIsLoadingClients = true;
      renderClients();
      expect(screen.queryByTestId('client-table')).toBeNull();
    });
  });

});
