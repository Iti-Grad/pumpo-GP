// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import ClientTable from './ClientTable';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t, isRTL: false }),
  };
});

vi.mock('../../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  FONT: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderTable = (props = {}) =>
  render(
    <MemoryRouter>
      <ClientTable clients={[]} {...props} />
    </MemoryRouter>
  );

const mockClient = (id, overrides = {}) => ({
  _id: id,
  username: `client${id}`,
  email: `client${id}@example.com`,
  profile: { fullName: `Client ${id}` },
  isRestricted: false,
  createdAt: new Date('2026-01-15').toISOString(),
  ...overrides,
});

const makeClients = (count) =>
  Array.from({ length: count }, (_, i) => mockClient(String(i + 1)));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientTable', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderTable()).not.toThrow();
    });

    it('renders the table headers', () => {
      renderTable();
      expect(screen.getByText('coach.clients.client_name')).toBeTruthy();
      expect(screen.getByText('coach.clients.status')).toBeTruthy();
      expect(screen.getByText('Joined')).toBeTruthy();
      expect(screen.getByText('coach.clients.actions')).toBeTruthy();
    });

    it('shows "NO CLIENTS FOUND" when there are no clients', () => {
      renderTable({ clients: [] });
      expect(screen.getByText('NO CLIENTS FOUND')).toBeTruthy();
    });
  });

  // ── Client Rows ────────────────────────────────────────────────────────────

  describe('Client Rows', () => {
    it('renders client name and email', () => {
      renderTable({ clients: [mockClient('1', { profile: { fullName: 'Alice Smith' }, email: 'alice@example.com' })] });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
      expect(screen.getByText('alice@example.com')).toBeTruthy();
    });

    it('falls back to username when fullName is missing', () => {
      renderTable({ clients: [mockClient('1', { profile: {}, username: 'aliceuser' })] });
      expect(screen.getByText('aliceuser')).toBeTruthy();
    });

    it('renders initials in the avatar', () => {
      renderTable({ clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })] });
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('shows an active status chip when the client is not restricted', () => {
      renderTable({ clients: [mockClient('1', { isRestricted: false })] });
      expect(screen.getByText('coach.clients.status_active')).toBeTruthy();
    });

    it('shows an inactive status chip when the client is restricted', () => {
      renderTable({ clients: [mockClient('1', { isRestricted: true })] });
      expect(screen.getByText('coach.clients.status_inactive')).toBeTruthy();
    });

    it('renders the formatted joined date', () => {
      renderTable({ clients: [mockClient('1', { createdAt: '2026-03-05T00:00:00.000Z' })] });
      expect(screen.getByText('Mar 5, 2026')).toBeTruthy();
    });

    it('shows "—" when there is no createdAt date', () => {
      renderTable({ clients: [mockClient('1', { createdAt: null })] });
      expect(screen.getByText('—')).toBeTruthy();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  describe('Navigation', () => {
    it('navigates to the client profile when a row is clicked', () => {
      renderTable({ clients: [mockClient('client-42')] });
      fireEvent.click(screen.getByText('Client client-42'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/clients/client-42');
    });

    it('navigates to the client profile when the view icon is clicked', () => {
      renderTable({ clients: [mockClient('client-42')] });
      const viewIcon = document.querySelector('svg[data-testid="VisibilityIcon"]');
      fireEvent.click(viewIcon.closest('button'));
      expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard/clients/client-42');
    });
  });

  // ── Delete Flow ────────────────────────────────────────────────────────────

  describe('Delete Flow', () => {
    it('opens the delete confirmation dialog when the delete icon is clicked', () => {
      renderTable({ clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })] });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      expect(screen.getByText('Remove Client')).toBeTruthy();
    });

    it('shows the client name in the confirmation message', () => {
      renderTable({ clients: [mockClient('1', { profile: { fullName: 'Alice Smith' } })] });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      // "Alice Smith" now appears both in the table row and inside the
      // confirmation message, so assert there are at least two matches.
      expect(screen.getAllByText('Alice Smith').length).toBeGreaterThanOrEqual(2);
    });

    it('calls onDeleteClient with the client id when confirmed', async () => {
      const onDeleteClient = vi.fn();
      renderTable({ clients: [mockClient('client-99')], onDeleteClient });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(onDeleteClient).toHaveBeenCalledWith('client-99');
      });
    });

    it('closes the dialog after confirming deletion', async () => {
      const onDeleteClient = vi.fn();
      renderTable({ clients: [mockClient('client-99')], onDeleteClient });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(screen.queryByText('Remove Client')).toBeNull();
      });
    });

    it('does not call onDeleteClient when cancelled', () => {
      const onDeleteClient = vi.fn();
      renderTable({ clients: [mockClient('client-99')], onDeleteClient });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      fireEvent.click(screen.getByText('Cancel'));
      expect(onDeleteClient).not.toHaveBeenCalled();
    });

    it('does not navigate to the profile when clicking the delete icon (row click is stopped)', () => {
      renderTable({ clients: [mockClient('client-99')] });
      const deleteIcon = document.querySelector('svg[data-testid="DeleteIcon"]');
      fireEvent.click(deleteIcon.closest('button'));
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  // ── Local Pagination ───────────────────────────────────────────────────────

  describe('Local Pagination', () => {
    it('does not show pagination controls when there is only one page', () => {
      renderTable({ clients: makeClients(3) });
      expect(screen.queryByText('1–3')).toBeNull();
    });

    it('shows pagination controls when there is more than one page', () => {
      renderTable({ clients: makeClients(7) });
      expect(screen.getByText('1–5')).toBeTruthy();
    });

    it('shows only the first 5 clients on page one', () => {
      renderTable({ clients: makeClients(7) });
      expect(screen.getByText('Client 1')).toBeTruthy();
      expect(screen.getByText('Client 5')).toBeTruthy();
      expect(screen.queryByText('Client 6')).toBeNull();
    });

    it('disables the previous button on the first page', () => {
      renderTable({ clients: makeClients(7) });
      const [prevButton] = document.querySelectorAll('.MuiIconButton-root[disabled]');
      expect(prevButton).toBeTruthy();
    });

    it('shows the next page of clients when next is clicked', () => {
      renderTable({ clients: makeClients(7) });
      const nextButton = document.querySelector('svg[data-testid="ChevronRightIcon"]').closest('button');
      fireEvent.click(nextButton);
      expect(screen.getByText('Client 6')).toBeTruthy();
      expect(screen.queryByText('Client 1')).toBeNull();
    });
  });

  // ── Backend Pagination ─────────────────────────────────────────────────────

  describe('Backend Pagination', () => {
    it('calls onPageChange with page + 1 when next is clicked', () => {
      const onPageChange = vi.fn();
      renderTable({
        clients: makeClients(5),
        useBackendPagination: true,
        page: 2,
        totalPages: 3,
        onPageChange,
      });
      const nextButton = document.querySelector('svg[data-testid="ChevronRightIcon"]').closest('button');
      fireEvent.click(nextButton);
      expect(onPageChange).toHaveBeenCalledWith(3);
    });

    it('calls onPageChange with page - 1 when prev is clicked', () => {
      const onPageChange = vi.fn();
      renderTable({
        clients: makeClients(5),
        useBackendPagination: true,
        page: 2,
        totalPages: 3,
        onPageChange,
      });
      const prevButton = document.querySelector('svg[data-testid="ChevronLeftIcon"]').closest('button');
      fireEvent.click(prevButton);
      expect(onPageChange).toHaveBeenCalledWith(1);
    });

    it('disables the prev button when on the first backend page', () => {
      renderTable({
        clients: makeClients(5),
        useBackendPagination: true,
        page: 1,
        totalPages: 3,
      });
      const prevButton = document.querySelector('svg[data-testid="ChevronLeftIcon"]').closest('button');
      expect(prevButton.disabled).toBe(true);
    });

    it('disables the next button when on the last backend page', () => {
      renderTable({
        clients: makeClients(5),
        useBackendPagination: true,
        page: 3,
        totalPages: 3,
      });
      const nextButton = document.querySelector('svg[data-testid="ChevronRightIcon"]').closest('button');
      expect(nextButton.disabled).toBe(true);
    });
  });

});
