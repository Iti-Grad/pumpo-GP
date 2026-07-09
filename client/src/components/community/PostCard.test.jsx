// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import PostCard from './PostCard';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

vi.mock('react-hot-toast', () => ({
  default: {
    loading: vi.fn(() => 'toast-id-1'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ConnectionButton and CommentSection have their own dedicated test files;
// here we stub them so PostCard's own rendering/logic is what's verified.
vi.mock('./ConnectionButton', () => ({
  default: ({ targetUserId }) => <div data-testid="connection-button">{targetUserId}</div>,
}));

vi.mock('./CommentSection', () => ({
  default: ({ postId }) => <div data-testid="comment-section">{postId}</div>,
}));

// ── Community selectors ──
const mockToggleLike = vi.fn();
const mockDeletePost = vi.fn();

vi.mock('../../store/community/communitySelectors', () => ({
  useCommunityActions: () => ({ toggleLike: mockToggleLike, deletePost: mockDeletePost }),
}));

// ── Auth selectors ──
let mockCurrentUser = { _id: 'user-1' };

vi.mock('../../store/auth/authSelectors', () => ({
  useUser: () => mockCurrentUser,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const mockPost = (overrides = {}) => ({
  _id: 'post-1',
  author: { _id: 'user-1', fullName: 'John Doe', avatar: null, role: 'Coach', isPro: false },
  content: 'This is my post content',
  createdAtReadable: '2h ago',
  visibility: 'public',
  imageUrl: null,
  isLiked: false,
  likesCount: 5,
  commentsCount: 3,
  ...overrides,
});

const renderCard = (post = mockPost()) => render(<PostCard post={post} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PostCard', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockCurrentUser = { _id: 'user-1' };
    mockDeletePost.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCard()).not.toThrow();
    });

    it('renders the author name', () => {
      renderCard(mockPost({ author: { _id: 'user-2', fullName: 'Alice Smith' } }));
      expect(screen.getByText('Alice Smith')).toBeTruthy();
    });

    it('falls back to "Unknown" when the author name is missing', () => {
      renderCard(mockPost({ author: {} }));
      expect(screen.getByText('Unknown')).toBeTruthy();
    });

    it('renders the avatar initial', () => {
      renderCard(mockPost({ author: { _id: 'user-2', fullName: 'Alice Smith' } }));
      expect(screen.getByText('A')).toBeTruthy();
    });

    it('falls back to "?" in the avatar when the author name is missing', () => {
      renderCard(mockPost({ author: {} }));
      expect(screen.getByText('?')).toBeTruthy();
    });

    it('renders the post content', () => {
      renderCard(mockPost({ content: 'Hello world' }));
      expect(screen.getByText('Hello world')).toBeTruthy();
    });

    it('renders the timestamp', () => {
      renderCard(mockPost({ createdAtReadable: '5m ago' }));
      expect(screen.getByText('5m ago')).toBeTruthy();
    });

    it('renders the ConnectionButton with the author id', () => {
      renderCard(mockPost({ author: { _id: 'user-2' } }));
      expect(screen.getByTestId('connection-button').textContent).toBe('user-2');
    });

    it('shows the lock icon for a private post', () => {
      renderCard(mockPost({ visibility: 'private' }));
      expect(document.querySelector('svg[data-testid="LockIcon"]')).toBeTruthy();
    });

    it('does not show the lock icon for a public post', () => {
      renderCard(mockPost({ visibility: 'public' }));
      expect(document.querySelector('svg[data-testid="LockIcon"]')).toBeNull();
    });

    it('renders the post image when imageUrl is present', () => {
      renderCard(mockPost({ imageUrl: 'https://example.com/photo.jpg' }));
      const img = screen.getByAltText('post');
      expect(img.getAttribute('src')).toBe('https://example.com/photo.jpg');
    });

    it('does not render an image when imageUrl is missing', () => {
      renderCard(mockPost({ imageUrl: null }));
      expect(screen.queryByAltText('post')).toBeNull();
    });

    it('shows the pro badge when the author isPro', () => {
      renderCard(mockPost({ author: { _id: 'user-2', isPro: true } }));
      expect(screen.getByText('community.posts_feed.pro_badge')).toBeTruthy();
    });

    it('does not show the pro badge when the author is not pro', () => {
      renderCard(mockPost({ author: { _id: 'user-2', isPro: false } }));
      expect(screen.queryByText('community.posts_feed.pro_badge')).toBeNull();
    });
  });

  // ── Counts Formatting ──────────────────────────────────────────────────────

  describe('Counts Formatting', () => {
    it('shows the raw number for likes under 1000', () => {
      renderCard(mockPost({ likesCount: 42 }));
      expect(screen.getByText('42')).toBeTruthy();
    });

    it('formats likes over 1000 as "Xk"', () => {
      renderCard(mockPost({ likesCount: 1500 }));
      expect(screen.getByText('1.5k')).toBeTruthy();
    });

    it('renders the comments count', () => {
      renderCard(mockPost({ commentsCount: 7 }));
      expect(screen.getByText('7')).toBeTruthy();
    });
  });

  // ── Like Button ────────────────────────────────────────────────────────────

  describe('Like Button', () => {
    it('shows the filled heart icon when the post is liked', () => {
      renderCard(mockPost({ isLiked: true }));
      expect(document.querySelector('svg[data-testid="FavoriteIcon"]')).toBeTruthy();
    });

    it('shows the outline heart icon when the post is not liked', () => {
      renderCard(mockPost({ isLiked: false }));
      expect(document.querySelector('svg[data-testid="FavoriteBorderIcon"]')).toBeTruthy();
    });

    it('calls toggleLike with the post id when clicked', () => {
      renderCard(mockPost({ _id: 'post-42' }));
      const heartIcon = document.querySelector('svg[data-testid="FavoriteBorderIcon"]');
      fireEvent.click(heartIcon.closest('button'));
      expect(mockToggleLike).toHaveBeenCalledWith('post-42');
    });
  });

  // ── Comments Toggle ────────────────────────────────────────────────────────

  describe('Comments Toggle', () => {
    it('does not render CommentSection by default', () => {
      renderCard();
      expect(screen.queryByTestId('comment-section')).toBeNull();
    });

    it('shows CommentSection when the comment icon is clicked', () => {
      renderCard(mockPost({ _id: 'post-1' }));
      const commentIcon = document.querySelector('svg[data-testid="ChatBubbleOutlineOutlinedIcon"]');
      fireEvent.click(commentIcon.closest('button'));
      expect(screen.getByTestId('comment-section').textContent).toBe('post-1');
    });

    it('hides CommentSection when clicked again', () => {
      renderCard();
      const commentIcon = document.querySelector('svg[data-testid="ChatBubbleOutlineOutlinedIcon"]');
      const button = commentIcon.closest('button');
      fireEvent.click(button);
      fireEvent.click(button);
      expect(screen.queryByTestId('comment-section')).toBeNull();
    });
  });

  // ── Owner Menu ─────────────────────────────────────────────────────────────

  describe('Owner Menu', () => {
    it('shows the more-options button when the current user owns the post', () => {
      mockCurrentUser = { _id: 'user-1' };
      renderCard(mockPost({ author: { _id: 'user-1' } }));
      expect(document.querySelector('svg[data-testid="MoreHorizIcon"]')).toBeTruthy();
    });

    it('does not show the more-options button for another user\'s post', () => {
      mockCurrentUser = { _id: 'user-1' };
      renderCard(mockPost({ author: { _id: 'user-2' } }));
      expect(document.querySelector('svg[data-testid="MoreHorizIcon"]')).toBeNull();
    });

    it('opens the menu with a delete option when clicked', () => {
      mockCurrentUser = { _id: 'user-1' };
      renderCard(mockPost({ author: { _id: 'user-1' } }));
      const moreIcon = document.querySelector('svg[data-testid="MoreHorizIcon"]');
      fireEvent.click(moreIcon.closest('button'));
      expect(screen.getByText('community.posts.delete')).toBeTruthy();
    });

    it('calls deletePost with the post id when delete is clicked, with a loading then success toast', async () => {
      mockDeletePost.mockResolvedValueOnce({});
      mockCurrentUser = { _id: 'user-1' };
      renderCard(mockPost({ _id: 'post-99', author: { _id: 'user-1' } }));
      const moreIcon = document.querySelector('svg[data-testid="MoreHorizIcon"]');
      fireEvent.click(moreIcon.closest('button'));
      fireEvent.click(screen.getByText('community.posts.delete'));

      expect(toast.loading).toHaveBeenCalledWith('community.posts.toast_deleting');

      await waitFor(() => {
        expect(mockDeletePost).toHaveBeenCalledWith('post-99');
        expect(toast.success).toHaveBeenCalledWith('community.posts.toast_deleted', { id: 'toast-id-1' });
      });
    });

    it('shows an error toast when deletePost fails', async () => {
      mockDeletePost.mockRejectedValueOnce(new Error('boom'));
      mockCurrentUser = { _id: 'user-1' };
      renderCard(mockPost({ author: { _id: 'user-1' } }));
      const moreIcon = document.querySelector('svg[data-testid="MoreHorizIcon"]');
      fireEvent.click(moreIcon.closest('button'));
      fireEvent.click(screen.getByText('community.posts.delete'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('community.posts.toast_delete_failed', { id: 'toast-id-1' });
      });
    });
  });

});
