// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Connections from './Connections';

// ─── Mocks ────────────────────────────────────────────────────────────────────

// t is created once inside the factory so it keeps a stable reference
// across renders (see the CoachesPage fix for why this matters).
vi.mock('../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t, isRTL: false }),
  };
});

vi.mock('../../components/layout/MainLayout', () => ({
  default: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

vi.mock('../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Connections selectors ──
const mockFetchAll = vi.fn();
const mockAcceptRequest = vi.fn();
const mockRejectRequest = vi.fn();
const mockCancelSentRequest = vi.fn();
const mockRemoveConnection = vi.fn();

let mockConnections = [];
let mockPending = [];
let mockSent = [];
let mockLoading = false;

vi.mock('../../store/connections/connectionSelectors', () => ({
  useConnections: () => mockConnections,
  usePendingRequests: () => mockPending,
  useSentRequests: () => mockSent,
  useConnectionsLoading: () => mockLoading,
  useConnectionActions: () => ({
    fetchAll: mockFetchAll,
    acceptRequest: mockAcceptRequest,
    rejectRequest: mockRejectRequest,
    cancelSentRequest: mockCancelSentRequest,
    removeConnection: mockRemoveConnection,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderConnections = () =>
  render(
    <MemoryRouter>
      <Connections />
    </MemoryRouter>
  );

const mockUser = (id, fullName = `User ${id}`) => ({ _id: id, fullName });

const mockConnection = (id, user = mockUser(id)) => ({ _id: id, user });
const mockPendingReq = (id, requester = mockUser(id)) => ({ _id: id, requester });
const mockSentReq = (id, receiver = mockUser(id)) => ({ _id: id, receiver });

const getTabs = () => screen.getAllByRole('tab');

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Connections Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockConnections = [];
    mockPending = [];
    mockSent = [];
    mockLoading = false;
    mockAcceptRequest.mockReset();
    mockRejectRequest.mockReset();
    mockCancelSentRequest.mockReset();
    mockRemoveConnection.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderConnections()).not.toThrow();
    });

    it('renders inside MainLayout', () => {
      renderConnections();
      expect(screen.getByTestId('main-layout')).toBeTruthy();
    });

    it('renders the page title', () => {
      renderConnections();
      expect(screen.getByText('connections.title')).toBeTruthy();
    });

    it('renders three tabs', () => {
      renderConnections();
      expect(getTabs().length).toBe(3);
    });

    it('does not show a count suffix on tabs when lists are empty', () => {
      renderConnections();
      expect(screen.getByText('connections.tabs.my_connections')).toBeTruthy();
    });

    it('shows a count suffix on the connections tab when connections exist', () => {
      mockConnections = [mockConnection('1'), mockConnection('2')];
      renderConnections();
      expect(screen.getByText('connections.tabs.my_connections (2)')).toBeTruthy();
    });

    it('shows a count suffix on the pending tab when requests exist', () => {
      mockPending = [mockPendingReq('1')];
      renderConnections();
      expect(screen.getByText('connections.tabs.pending (1)')).toBeTruthy();
    });

    it('shows a count suffix on the sent tab when requests exist', () => {
      mockSent = [mockSentReq('1'), mockSentReq('2'), mockSentReq('3')];
      renderConnections();
      expect(screen.getByText('connections.tabs.sent (3)')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows a spinner while loading', () => {
      mockLoading = true;
      renderConnections();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('does not show tab content while loading', () => {
      mockLoading = true;
      mockConnections = [mockConnection('1')];
      renderConnections();
      expect(screen.queryByText('User 1')).toBeNull();
    });
  });

  // ── My Connections Tab ─────────────────────────────────────────────────────

  describe('My Connections Tab', () => {
    it('shows the empty message when there are no connections', () => {
      renderConnections();
      expect(screen.getByText('connections.empty.connections')).toBeTruthy();
    });

    it('renders a card for each connection', () => {
      mockConnections = [mockConnection('1', mockUser('1', 'Alice')), mockConnection('2', mockUser('2', 'Bob'))];
      renderConnections();
      expect(screen.getByText('Alice')).toBeTruthy();
      expect(screen.getByText('Bob')).toBeTruthy();
    });

    it('calls removeConnection with the correct user id when remove is clicked', async () => {
      mockRemoveConnection.mockResolvedValueOnce({});
      mockConnections = [mockConnection('conn-1', mockUser('user-1', 'Alice'))];
      renderConnections();

      fireEvent.click(screen.getByText('connections.actions.remove'));

      await waitFor(() => {
        expect(mockRemoveConnection).toHaveBeenCalledWith('user-1');
      });
    });

    it('shows an error toast when removeConnection fails', async () => {
      mockRemoveConnection.mockRejectedValueOnce({ response: { data: { message: 'Failed to remove' } } });
      mockConnections = [mockConnection('conn-1', mockUser('user-1', 'Alice'))];
      renderConnections();

      fireEvent.click(screen.getByText('connections.actions.remove'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Failed to remove');
      });
    });
  });

  // ── Pending Tab ────────────────────────────────────────────────────────────

  describe('Pending Tab', () => {
    it('shows the empty message when there are no pending requests', () => {
      renderConnections();
      fireEvent.click(getTabs()[1]);
      expect(screen.getByText('connections.empty.pending')).toBeTruthy();
    });

    it('renders a card for each pending request', () => {
      mockPending = [mockPendingReq('1', mockUser('1', 'Charlie'))];
      renderConnections();
      fireEvent.click(getTabs()[1]);
      expect(screen.getByText('Charlie')).toBeTruthy();
    });

    it('calls acceptRequest with the requester id when accept is clicked', async () => {
      mockAcceptRequest.mockResolvedValueOnce({});
      mockPending = [mockPendingReq('req-1', mockUser('user-2', 'Charlie'))];
      renderConnections();
      fireEvent.click(getTabs()[1]);

      fireEvent.click(screen.getByText('connections.actions.accept'));

      await waitFor(() => {
        expect(mockAcceptRequest).toHaveBeenCalledWith('user-2');
      });
    });

    it('calls rejectRequest with the requester id when reject is clicked', async () => {
      mockRejectRequest.mockResolvedValueOnce({});
      mockPending = [mockPendingReq('req-1', mockUser('user-2', 'Charlie'))];
      renderConnections();
      fireEvent.click(getTabs()[1]);

      fireEvent.click(screen.getByText('connections.actions.reject'));

      await waitFor(() => {
        expect(mockRejectRequest).toHaveBeenCalledWith('user-2');
      });
    });

    it('shows an error toast when acceptRequest fails', async () => {
      mockAcceptRequest.mockRejectedValueOnce({ response: { data: { message: 'Accept failed' } } });
      mockPending = [mockPendingReq('req-1', mockUser('user-2', 'Charlie'))];
      renderConnections();
      fireEvent.click(getTabs()[1]);

      fireEvent.click(screen.getByText('connections.actions.accept'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Accept failed');
      });
    });

    it('falls back to a generic error message when the server gives no message', async () => {
      mockAcceptRequest.mockRejectedValueOnce(new Error('boom'));
      mockPending = [mockPendingReq('req-1', mockUser('user-2', 'Charlie'))];
      renderConnections();
      fireEvent.click(getTabs()[1]);

      fireEvent.click(screen.getByText('connections.actions.accept'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('connections.actions.action_failed');
      });
    });
  });

  // ── Sent Tab ───────────────────────────────────────────────────────────────

  describe('Sent Tab', () => {
    it('shows the empty message when there are no sent requests', () => {
      renderConnections();
      fireEvent.click(getTabs()[2]);
      expect(screen.getByText('connections.empty.sent')).toBeTruthy();
    });

    it('renders a card for each sent request', () => {
      mockSent = [mockSentReq('1', mockUser('1', 'Dana'))];
      renderConnections();
      fireEvent.click(getTabs()[2]);
      expect(screen.getByText('Dana')).toBeTruthy();
    });

    it('renders a pending chip for each sent request', () => {
      mockSent = [mockSentReq('1', mockUser('1', 'Dana'))];
      renderConnections();
      fireEvent.click(getTabs()[2]);
      expect(screen.getByText('connections.actions.pending')).toBeTruthy();
    });

    it('calls cancelSentRequest with the receiver id when the chip is deleted', async () => {
      mockCancelSentRequest.mockResolvedValueOnce({});
      mockSent = [mockSentReq('req-1', mockUser('user-3', 'Dana'))];
      renderConnections();
      fireEvent.click(getTabs()[2]);

      const deleteIcon = document.querySelector('.MuiChip-deleteIcon');
      fireEvent.click(deleteIcon);

      await waitFor(() => {
        expect(mockCancelSentRequest).toHaveBeenCalledWith('user-3');
      });
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchAll on mount', () => {
      renderConnections();
      expect(mockFetchAll).toHaveBeenCalled();
    });

    it('calls fetchAll only once', () => {
      renderConnections();
      expect(mockFetchAll).toHaveBeenCalledTimes(1);
    });
  });

});
