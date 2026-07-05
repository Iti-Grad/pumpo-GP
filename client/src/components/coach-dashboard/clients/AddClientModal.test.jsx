// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AddClientModal from './AddClientModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Clients store (zustand-style selector hook) ──
const mockLinkClient = vi.fn();
const mockFetchClients = vi.fn();

const storeState = {
  linkClient: (...args) => mockLinkClient(...args),
  fetchClients: (...args) => mockFetchClients(...args),
};

vi.mock('../../../store/coach/clients/clientsStore', () => ({
  default: (selector) => selector(storeState),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderModal = (props = {}) =>
  render(<AddClientModal open={true} onClose={vi.fn()} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AddClientModal', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockLinkClient.mockReset();
    mockFetchClients.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderModal()).not.toThrow();
    });

    it('renders the modal title when open', () => {
      renderModal();
      expect(screen.getByText('ADD NEW ATHLETE')).toBeTruthy();
    });

    it('does not render the modal content when closed', () => {
      renderModal({ open: false });
      expect(screen.queryByText('ADD NEW ATHLETE')).toBeNull();
    });

    it('renders the email input with the correct placeholder', () => {
      renderModal();
      expect(screen.getByPlaceholderText('athlete@example.com')).toBeTruthy();
    });

    it('renders the CANCEL and SEND INVITE buttons', () => {
      renderModal();
      expect(screen.getByText('CANCEL')).toBeTruthy();
      expect(screen.getByText('SEND INVITE')).toBeTruthy();
    });
  });

  // ── Closing ────────────────────────────────────────────────────────────────

  describe('Closing', () => {
    it('calls onClose when CANCEL is clicked', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.click(screen.getByText('CANCEL'));
      expect(onClose).toHaveBeenCalled();
    });

    it('calls onClose when the close icon is clicked', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(onClose).toHaveBeenCalled();
    });
  });

  // ── Validation ─────────────────────────────────────────────────────────────

  describe('Validation', () => {
    it('shows an error toast when submitting with an empty email', () => {
      renderModal();
      fireEvent.click(screen.getByText('SEND INVITE'));
      expect(toast.error).toHaveBeenCalledWith('Please enter a client email');
      expect(mockLinkClient).not.toHaveBeenCalled();
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────

  describe('Submission', () => {
    it('calls linkClient with the entered email', async () => {
      mockLinkClient.mockResolvedValueOnce({});
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(mockLinkClient).toHaveBeenCalledWith('athlete@example.com');
      });
    });

    it('shows a success toast after a successful invite', async () => {
      mockLinkClient.mockResolvedValueOnce({});
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          'Invitation sent to athlete@example.com',
          expect.objectContaining({ icon: '🚀' })
        );
      });
    });

    it('refreshes the clients list after a successful invite', async () => {
      mockLinkClient.mockResolvedValueOnce({});
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(mockFetchClients).toHaveBeenCalledWith({ page: 1, limit: 5 });
      });
    });

    it('calls onClose after a successful invite', async () => {
      mockLinkClient.mockResolvedValueOnce({});
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
    });

    it('shows an error toast when linkClient rejects with a message', async () => {
      mockLinkClient.mockRejectedValueOnce(new Error('Client already linked'));
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Client already linked');
      });
    });

    it('falls back to a generic error message when the rejection has no message', async () => {
      mockLinkClient.mockRejectedValueOnce({});
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Failed to add client');
      });
    });

    it('does not call onClose when linkClient fails', async () => {
      mockLinkClient.mockRejectedValueOnce(new Error('boom'));
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled();
      });
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows a spinner and disables the input while submitting', async () => {
      let resolvePromise;
      mockLinkClient.mockReturnValueOnce(new Promise((res) => { resolvePromise = res; }));
      renderModal();
      fireEvent.change(screen.getByPlaceholderText('athlete@example.com'), {
        target: { value: 'athlete@example.com' },
      });
      fireEvent.click(screen.getByText('SEND INVITE'));

      await waitFor(() => {
        expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
        expect(screen.getByPlaceholderText('athlete@example.com').disabled).toBe(true);
      });

      resolvePromise({});
    });
  });

});
