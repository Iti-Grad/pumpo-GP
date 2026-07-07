// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CommentSection from './CommentSection';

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

// ── Community selectors ──
const mockFetchComments = vi.fn();
const mockAddComment = vi.fn();
const mockDeleteComment = vi.fn();

let mockPostCommentsState = undefined;

vi.mock('../../store/community/communitySelectors', () => ({
  usePostComments: () => mockPostCommentsState,
  useCommunityActions: () => ({
    fetchComments: mockFetchComments,
    addComment: mockAddComment,
    deleteComment: mockDeleteComment,
  }),
}));

// ── Auth selectors ──
let mockCurrentUser = null;

vi.mock('../../store/auth/authSelectors', () => ({
  useUser: () => mockCurrentUser,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderSection = (postId = 'post-1') => render(<CommentSection postId={postId} />);

const mockComment = (overrides = {}) => ({
  _id: 'c1',
  author: { _id: 'user-2', fullName: 'Alice Smith', avatar: null },
  content: 'Great post!',
  createdAtReadable: '2h ago',
  ...overrides,
});

const getTextInput = () => screen.getByPlaceholderText('community.comments.placeholder');

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CommentSection', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPostCommentsState = undefined;
    mockCurrentUser = { _id: 'user-1', fullName: 'John Doe', avatar: null };
    mockAddComment.mockReset();
    mockDeleteComment.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      mockPostCommentsState = { docs: [], loading: false };
      expect(() => renderSection()).not.toThrow();
    });

    it('renders the current user avatar initial', () => {
      mockPostCommentsState = { docs: [], loading: false };
      mockCurrentUser = { _id: 'user-1', fullName: 'John Doe' };
      renderSection();
      expect(screen.getByText('J')).toBeTruthy();
    });

    it('falls back to "U" in the avatar when there is no current user name', () => {
      mockPostCommentsState = { docs: [], loading: false };
      mockCurrentUser = null;
      renderSection();
      expect(screen.getByText('U')).toBeTruthy();
    });

    it('renders the comment input with the correct placeholder', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      expect(getTextInput()).toBeTruthy();
    });

    it('disables the send button when the input is empty', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      expect(sendButton.disabled).toBe(true);
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeletons when loading with no comments yet', () => {
      mockPostCommentsState = { docs: [], loading: true };
      renderSection();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('treats an undefined state as loading', () => {
      mockPostCommentsState = undefined;
      renderSection();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('does not show skeletons once comments are loaded, even if loading is true', () => {
      mockPostCommentsState = { docs: [mockComment()], loading: true };
      renderSection();
      expect(screen.getByText('Great post!')).toBeTruthy();
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows the "no comments" message when there are none and not loading', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      expect(screen.getByText('community.comments.no_comments')).toBeTruthy();
    });
  });

  // ── Comments List ──────────────────────────────────────────────────────────

  describe('Comments List', () => {
    it('renders the author name, content, and timestamp', () => {
      mockPostCommentsState = {
        docs: [mockComment({ author: { _id: 'user-2', fullName: 'Alice Smith' }, content: 'Nice work!', createdAtReadable: '3h ago' })],
        loading: false,
      };
      renderSection();
      expect(screen.getByText('Alice Smith')).toBeTruthy();
      expect(screen.getByText('Nice work!')).toBeTruthy();
      expect(screen.getByText('3h ago')).toBeTruthy();
    });

    it('renders multiple comments', () => {
      mockPostCommentsState = {
        docs: [
          mockComment({ _id: 'c1', content: 'First comment' }),
          mockComment({ _id: 'c2', content: 'Second comment' }),
        ],
        loading: false,
      };
      renderSection();
      expect(screen.getByText('First comment')).toBeTruthy();
      expect(screen.getByText('Second comment')).toBeTruthy();
    });

    it('shows a delete icon on the current user\'s own comment', () => {
      mockCurrentUser = { _id: 'user-1', fullName: 'John Doe' };
      mockPostCommentsState = {
        docs: [mockComment({ author: { _id: 'user-1', fullName: 'John Doe' } })],
        loading: false,
      };
      renderSection();
      expect(document.querySelector('svg[data-testid="DeleteOutlinedIcon"]')).toBeTruthy();
    });

    it('does not show a delete icon on another user\'s comment', () => {
      mockCurrentUser = { _id: 'user-1', fullName: 'John Doe' };
      mockPostCommentsState = {
        docs: [mockComment({ author: { _id: 'user-2', fullName: 'Alice Smith' } })],
        loading: false,
      };
      renderSection();
      expect(document.querySelector('svg[data-testid="DeleteOutlinedIcon"]')).toBeNull();
    });
  });

  // ── Sending Comments ───────────────────────────────────────────────────────

  describe('Sending Comments', () => {
    it('enables the send button once text is entered', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      fireEvent.change(getTextInput(), { target: { value: 'Hello!' } });
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      expect(sendButton.disabled).toBe(false);
    });

    it('calls addComment with the postId and trimmed text when the send button is clicked', async () => {
      mockAddComment.mockResolvedValueOnce({});
      mockPostCommentsState = { docs: [], loading: false };
      renderSection('post-42');
      fireEvent.change(getTextInput(), { target: { value: '  Nice!  ' } });
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(mockAddComment).toHaveBeenCalledWith('post-42', 'Nice!');
      });
    });

    it('sends the comment when Enter is pressed without Shift', async () => {
      mockAddComment.mockResolvedValueOnce({});
      mockPostCommentsState = { docs: [], loading: false };
      renderSection('post-1');
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Quick comment' } });
      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(mockAddComment).toHaveBeenCalledWith('post-1', 'Quick comment');
      });
    });

    it('does not send when Shift+Enter is pressed', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Multi-line' } });
      fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
      expect(mockAddComment).not.toHaveBeenCalled();
    });

    it('clears the input after a successful send', async () => {
      mockAddComment.mockResolvedValueOnce({});
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Hello!' } });
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(input.value).toBe('');
      });
    });

    it('shows an error toast when addComment fails', async () => {
      mockAddComment.mockRejectedValueOnce(new Error('fail'));
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      fireEvent.change(getTextInput(), { target: { value: 'Hello!' } });
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('community.comments.failed_add');
      });
    });

    it('does not send when the input is only whitespace', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection();
      fireEvent.change(getTextInput(), { target: { value: '   ' } });
      const sendButton = document.querySelector('svg[data-testid="SendIcon"]').closest('button');
      expect(sendButton.disabled).toBe(true);
    });
  });

  // ── Deleting Comments ──────────────────────────────────────────────────────

  describe('Deleting Comments', () => {
    it('calls deleteComment with the postId and comment id', async () => {
      mockDeleteComment.mockResolvedValueOnce({});
      mockCurrentUser = { _id: 'user-1', fullName: 'John Doe' };
      mockPostCommentsState = {
        docs: [mockComment({ _id: 'comment-99', author: { _id: 'user-1' } })],
        loading: false,
      };
      renderSection('post-7');
      const deleteIcon = document.querySelector('svg[data-testid="DeleteOutlinedIcon"]');
      fireEvent.click(deleteIcon.closest('button'));

      await waitFor(() => {
        expect(mockDeleteComment).toHaveBeenCalledWith('post-7', 'comment-99');
      });
    });

    it('shows an error toast when deleteComment fails', async () => {
      mockDeleteComment.mockRejectedValueOnce(new Error('fail'));
      mockCurrentUser = { _id: 'user-1', fullName: 'John Doe' };
      mockPostCommentsState = {
        docs: [mockComment({ author: { _id: 'user-1' } })],
        loading: false,
      };
      renderSection();
      const deleteIcon = document.querySelector('svg[data-testid="DeleteOutlinedIcon"]');
      fireEvent.click(deleteIcon.closest('button'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('community.comments.failed_delete');
      });
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchComments when there is no existing state for the post', () => {
      mockPostCommentsState = undefined;
      renderSection('post-5');
      expect(mockFetchComments).toHaveBeenCalledWith('post-5');
    });

    it('does not call fetchComments when state already exists for the post', () => {
      mockPostCommentsState = { docs: [], loading: false };
      renderSection('post-5');
      expect(mockFetchComments).not.toHaveBeenCalled();
    });
  });

});
