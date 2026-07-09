// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ConnectionButton from './ConnectionButton';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Connections selectors ──
const mockSendRequest = vi.fn();
const mockAcceptRequest = vi.fn();
const mockRejectRequest = vi.fn();
const mockCancelSentRequest = vi.fn();
const mockRemoveConnection = vi.fn();

let mockStatus = 'none';

vi.mock('../../store/connections/connectionSelectors', () => ({
  useConnectionStatus: () => mockStatus,
  useConnectionActions: () => ({
    sendRequest: mockSendRequest,
    acceptRequest: mockAcceptRequest,
    rejectRequest: mockRejectRequest,
    cancelSentRequest: mockCancelSentRequest,
    removeConnection: mockRemoveConnection,
  }),
}));

// ── Auth selectors ──
let mockCurrentUser = { _id: 'user-1', role: 'Customer' };

vi.mock('../../store/auth/authSelectors', () => ({
  useUser: () => mockCurrentUser,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderButton = (props = {}) =>
  render(<ConnectionButton targetUserId="user-2" targetUserRole="Coach" {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ConnectionButton', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockStatus = 'none';
    mockCurrentUser = { _id: 'user-1', role: 'Customer' };
    mockSendRequest.mockReset();
    mockCancelSentRequest.mockReset();
    mockRemoveConnection.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Guard Clauses ──────────────────────────────────────────────────────────

  describe('Guard Clauses', () => {
    it('renders nothing when targetUserId is missing', () => {
      const { container } = renderButton({ targetUserId: null });
      expect(container.innerHTML).toBe('');
    });

    it('renders nothing when the target is the current user', () => {
      mockCurrentUser = { _id: 'user-2', role: 'Customer' };
      const { container } = renderButton({ targetUserId: 'user-2' });
      expect(container.innerHTML).toBe('');
    });

    it('renders nothing when the current user is an Admin', () => {
      mockCurrentUser = { _id: 'user-1', role: 'Admin' };
      const { container } = renderButton();
      expect(container.innerHTML).toBe('');
    });

    it('renders nothing when the target user is an Admin', () => {
      const { container } = renderButton({ targetUserRole: 'Admin' });
      expect(container.innerHTML).toBe('');
    });
  });

  // ── Status: none ───────────────────────────────────────────────────────────

  describe('Status: none', () => {
    it('renders the connect button', () => {
      mockStatus = 'none';
      renderButton();
      expect(screen.getByText('connections.actions.connect')).toBeTruthy();
    });

    it('calls sendRequest with the target user id when clicked', async () => {
      mockStatus = 'none';
      mockSendRequest.mockResolvedValueOnce({});
      renderButton({ targetUserId: 'user-99' });
      fireEvent.click(screen.getByText('connections.actions.connect'));

      await waitFor(() => {
        expect(mockSendRequest).toHaveBeenCalledWith('user-99');
      });
    });

    it('shows an error toast when sendRequest fails', async () => {
      mockStatus = 'none';
      mockSendRequest.mockRejectedValueOnce({ response: { data: { message: 'Request failed' } } });
      renderButton();
      fireEvent.click(screen.getByText('connections.actions.connect'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Request failed');
      });
    });

    it('falls back to a generic error message when the server gives none', async () => {
      mockStatus = 'none';
      mockSendRequest.mockRejectedValueOnce(new Error('boom'));
      renderButton();
      fireEvent.click(screen.getByText('connections.actions.connect'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('connections.actions.action_failed');
      });
    });
  });

  // ── Status: pending_sent ───────────────────────────────────────────────────

  describe('Status: pending_sent', () => {
    it('renders the "request sent" button', () => {
      mockStatus = 'pending_sent';
      renderButton();
      expect(screen.getByText('connections.actions.request_sent')).toBeTruthy();
    });

    it('opens the cancel confirmation dialog when clicked', () => {
      mockStatus = 'pending_sent';
      renderButton();
      fireEvent.click(screen.getByText('connections.actions.request_sent'));
      expect(screen.getByText('connections.cancel_dialog.title')).toBeTruthy();
      expect(screen.getByText('connections.cancel_dialog.message')).toBeTruthy();
    });

    it('closes the dialog without cancelling when "keep" is clicked', async () => {
      mockStatus = 'pending_sent';
      renderButton();
      fireEvent.click(screen.getByText('connections.actions.request_sent'));
      fireEvent.click(screen.getByText('connections.cancel_dialog.keep'));

      await waitFor(() => {
        expect(screen.queryByText('connections.cancel_dialog.title')).toBeNull();
      });
      expect(mockCancelSentRequest).not.toHaveBeenCalled();
    });

    it('calls cancelSentRequest with the target user id when confirmed', async () => {
      mockStatus = 'pending_sent';
      mockCancelSentRequest.mockResolvedValueOnce({});
      renderButton({ targetUserId: 'user-55' });
      fireEvent.click(screen.getByText('connections.actions.request_sent'));
      fireEvent.click(screen.getByText('connections.cancel_dialog.confirm'));

      await waitFor(() => {
        expect(mockCancelSentRequest).toHaveBeenCalledWith('user-55');
      });
    });

    it('shows an error toast when cancelling fails', async () => {
      mockStatus = 'pending_sent';
      mockCancelSentRequest.mockRejectedValueOnce({ response: { data: { message: 'Cancel failed' } } });
      renderButton();
      fireEvent.click(screen.getByText('connections.actions.request_sent'));
      fireEvent.click(screen.getByText('connections.cancel_dialog.confirm'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Cancel failed');
      });
    });
  });

  // ── Status: pending_received ───────────────────────────────────────────────

  describe('Status: pending_received', () => {
    it('renders nothing', () => {
      mockStatus = 'pending_received';
      const { container } = renderButton();
      expect(container.innerHTML).toBe('');
    });
  });

  // ── Status: connected (default) ───────────────────────────────────────────

  describe('Status: connected', () => {
    it('renders the remove connection icon button', () => {
      mockStatus = 'connected';
      renderButton();
      expect(document.querySelector('svg[data-testid="PersonRemoveAlt1Icon"]')).toBeTruthy();
    });

    it('opens the remove confirmation dialog when clicked', () => {
      mockStatus = 'connected';
      renderButton();
      const icon = document.querySelector('svg[data-testid="PersonRemoveAlt1Icon"]');
      fireEvent.click(icon.closest('button'));
      expect(screen.getByText('connections.remove_dialog.title')).toBeTruthy();
      expect(screen.getByText('connections.remove_dialog.message')).toBeTruthy();
    });

    it('closes the dialog without removing when "keep" is clicked', async () => {
      mockStatus = 'connected';
      renderButton();
      const icon = document.querySelector('svg[data-testid="PersonRemoveAlt1Icon"]');
      fireEvent.click(icon.closest('button'));
      fireEvent.click(screen.getByText('connections.remove_dialog.keep'));

      await waitFor(() => {
        expect(screen.queryByText('connections.remove_dialog.title')).toBeNull();
      });
      expect(mockRemoveConnection).not.toHaveBeenCalled();
    });

    it('calls removeConnection with the target user id when confirmed', async () => {
      mockStatus = 'connected';
      mockRemoveConnection.mockResolvedValueOnce({});
      renderButton({ targetUserId: 'user-77' });
      const icon = document.querySelector('svg[data-testid="PersonRemoveAlt1Icon"]');
      fireEvent.click(icon.closest('button'));
      fireEvent.click(screen.getByText('connections.remove_dialog.confirm'));

      await waitFor(() => {
        expect(mockRemoveConnection).toHaveBeenCalledWith('user-77');
      });
    });

    it('shows an error toast when removing fails', async () => {
      mockStatus = 'connected';
      mockRemoveConnection.mockRejectedValueOnce({ response: { data: { message: 'Remove failed' } } });
      renderButton();
      const icon = document.querySelector('svg[data-testid="PersonRemoveAlt1Icon"]');
      fireEvent.click(icon.closest('button'));
      fireEvent.click(screen.getByText('connections.remove_dialog.confirm'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Remove failed');
      });
    });
  });

});
