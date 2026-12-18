// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import CreatePost from './CreatePost';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    loading: vi.fn(() => 'toast-id-1'),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// ── Community selectors ──
const mockCreatePost = vi.fn();
let mockCreating = false;

vi.mock('../../store/community/communitySelectors', () => ({
  useCreating: () => mockCreating,
  useCommunityActions: () => ({ createPost: mockCreatePost }),
}));

// ── Auth selectors ──
let mockCurrentUser = { profile: { fullName: 'John Doe', avatar: null } };

vi.mock('../../store/auth/authSelectors', () => ({
  useUser: () => mockCurrentUser,
}));

// jsdom does not implement these
beforeEach(() => {
  global.URL.createObjectURL = vi.fn(() => 'blob:mock-preview-url');
  global.URL.revokeObjectURL = vi.fn();
});

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderPost = () => render(<CreatePost />);

const getTextArea = () => screen.getByPlaceholderText('community.create_post.placeholder');
const getFileInput = () => document.querySelector('input[type="file"]');
const getPostButton = () => screen.getByText('community.create_post.post').closest('button');

const makeImageFile = (name = 'photo.png', sizeInBytes = 1024) => {
  const file = new File(['a'.repeat(sizeInBytes)], name, { type: 'image/png' });
  return file;
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CreatePost', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreating = false;
    mockCurrentUser = { profile: { fullName: 'John Doe', avatar: null } };
    mockCreatePost.mockReset();
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-preview-url');
    global.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderPost()).not.toThrow();
    });

    it('renders the current user avatar initial', () => {
      mockCurrentUser = { profile: { fullName: 'Alice Smith' } };
      renderPost();
      expect(screen.getByText('A')).toBeTruthy();
    });

    it('falls back to "U" when there is no user name', () => {
      mockCurrentUser = null;
      renderPost();
      expect(screen.getByText('U')).toBeTruthy();
    });

    it('renders the textarea with the correct placeholder', () => {
      renderPost();
      expect(getTextArea()).toBeTruthy();
    });

    it('renders the photo button', () => {
      renderPost();
      expect(screen.getByText('community.create_post.photo')).toBeTruthy();
    });

    it('renders the post button', () => {
      renderPost();
      expect(screen.getByText('community.create_post.post')).toBeTruthy();
    });

    it('shows the public visibility icon by default', () => {
      renderPost();
      expect(document.querySelector('svg[data-testid="PublicIcon"]')).toBeTruthy();
    });
  });

  // ── Post Button State ──────────────────────────────────────────────────────

  describe('Post Button State', () => {
    it('disables the post button when content is empty', () => {
      renderPost();
      expect(getPostButton().disabled).toBe(true);
    });

    it('enables the post button once content is entered', () => {
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      expect(getPostButton().disabled).toBe(false);
    });

    it('keeps the post button disabled while creating', () => {
      mockCreating = true;
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      expect(getPostButton().disabled).toBe(true);
    });
  });

  // ── Visibility Toggle ──────────────────────────────────────────────────────

  describe('Visibility Toggle', () => {
    it('switches to the private (lock) icon when toggled', () => {
      renderPost();
      const publicIcon = document.querySelector('svg[data-testid="PublicIcon"]');
      fireEvent.click(publicIcon.closest('button'));
      expect(document.querySelector('svg[data-testid="LockIcon"]')).toBeTruthy();
      expect(document.querySelector('svg[data-testid="PublicIcon"]')).toBeNull();
    });

    it('switches back to public when toggled twice', () => {
      renderPost();
      const publicIcon = document.querySelector('svg[data-testid="PublicIcon"]');
      const toggleButton = publicIcon.closest('button');
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);
      expect(document.querySelector('svg[data-testid="PublicIcon"]')).toBeTruthy();
    });
  });

  // ── Image Selection ────────────────────────────────────────────────────────

  describe('Image Selection', () => {
    it('shows an error toast when the file is too large', () => {
      renderPost();
      const bigFile = makeImageFile('big.png', 6 * 1024 * 1024);
      fireEvent.change(getFileInput(), { target: { files: [bigFile] } });
      expect(toast.error).toHaveBeenCalledWith('community.create_post.image_too_large');
    });

    it('shows an image preview after selecting a valid file', () => {
      renderPost();
      const file = makeImageFile();
      fireEvent.change(getFileInput(), { target: { files: [file] } });
      const preview = screen.getByAltText('preview');
      expect(preview.getAttribute('src')).toBe('blob:mock-preview-url');
    });

    it('does not show a preview for an oversized file', () => {
      renderPost();
      const bigFile = makeImageFile('big.png', 6 * 1024 * 1024);
      fireEvent.change(getFileInput(), { target: { files: [bigFile] } });
      expect(screen.queryByAltText('preview')).toBeNull();
    });

    it('removes the preview when the clear button is clicked', () => {
      renderPost();
      const file = makeImageFile();
      fireEvent.change(getFileInput(), { target: { files: [file] } });
      expect(screen.getByAltText('preview')).toBeTruthy();

      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(screen.queryByAltText('preview')).toBeNull();
    });

    it('revokes the object URL when the preview is cleared', () => {
      renderPost();
      const file = makeImageFile();
      fireEvent.change(getFileInput(), { target: { files: [file] } });
      const closeIcon = document.querySelector('svg[data-testid="CloseIcon"]');
      fireEvent.click(closeIcon.closest('button'));
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-preview-url');
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────

  describe('Submission', () => {
    it('does nothing when content is empty', () => {
      renderPost();
      const button = getPostButton();
      fireEvent.click(button);
      expect(mockCreatePost).not.toHaveBeenCalled();
    });

    it('shows a loading toast, then calls createPost with trimmed content, visibility, and image', async () => {
      mockCreatePost.mockResolvedValueOnce({});
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: '  Hello world  ' } });
      const file = makeImageFile();
      fireEvent.change(getFileInput(), { target: { files: [file] } });
      fireEvent.click(getPostButton());

      expect(toast.loading).toHaveBeenCalledWith('community.posts.toast_posting');

      await waitFor(() => {
        expect(mockCreatePost).toHaveBeenCalledWith('Hello world', 'public', file);
      });
    });

    it('passes null for the image when none was selected', async () => {
      mockCreatePost.mockResolvedValueOnce({});
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'No image post' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(mockCreatePost).toHaveBeenCalledWith('No image post', 'public', null);
      });
    });

    it('shows a success toast using the loading toast id after posting succeeds', async () => {
      mockCreatePost.mockResolvedValueOnce({});
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('community.posts.toast_posted', { id: 'toast-id-1' });
      });
    });

    it('clears the content field after a successful post', async () => {
      mockCreatePost.mockResolvedValueOnce({});
      renderPost();
      const textarea = getTextArea();
      fireEvent.change(textarea, { target: { value: 'Hello world' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(textarea.value).toBe('');
      });
    });

    it('resets visibility to public after a successful post', async () => {
      mockCreatePost.mockResolvedValueOnce({});
      renderPost();
      // switch to private first
      const publicIcon = document.querySelector('svg[data-testid="PublicIcon"]');
      fireEvent.click(publicIcon.closest('button'));

      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(document.querySelector('svg[data-testid="PublicIcon"]')).toBeTruthy();
      });
    });

    it('shows an error toast with the loading toast id when createPost fails', async () => {
      mockCreatePost.mockRejectedValueOnce({ response: { data: { message: 'Post failed' } } });
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Post failed', { id: 'toast-id-1' });
      });
    });

    it('falls back to a generic error message when the server gives none', async () => {
      mockCreatePost.mockRejectedValueOnce(new Error('boom'));
      renderPost();
      fireEvent.change(getTextArea(), { target: { value: 'Hello world' } });
      fireEvent.click(getPostButton());

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('community.posts.toast_post_failed', { id: 'toast-id-1' });
      });
    });
  });

});
