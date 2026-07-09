// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Community from './Community';

// ─── Mocks ────────────────────────────────────────────────────────────────────

// t is created once inside the factory (not recreated per render) so it keeps
// a stable reference across renders — see notes from the CoachesPage fix.
vi.mock('../../context/LanguageContext', () => {
  const t = (key) => key;
  return {
    useLanguage: () => ({ t }),
  };
});

vi.mock('../../components/layout/MainLayout', () => ({
  default: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

vi.mock('../../components/community/CreatePost', () => ({
  default: () => <div data-testid="create-post" />,
}));

vi.mock('../../components/community/PostCard', () => ({
  default: ({ post }) => <div data-testid={`post-card-${post._id}`}>{post.content}</div>,
}));

vi.mock('../../components/community/CoachingWidget', () => ({
  default: () => <div data-testid="coaching-widget" />,
}));

vi.mock('../../components/community/StatsWidget', () => ({
  default: () => <div data-testid="stats-widget" />,
}));

// ── Community selectors ──
const mockFetchPosts = vi.fn();
let mockPosts = [];
let mockPage = 1;
let mockTotalPages = 1;
let mockLoadingFeed = false;

vi.mock('../../store/community/communitySelectors', () => ({
  usePosts: () => mockPosts,
  useFeedPage: () => mockPage,
  useFeedTotalPages: () => mockTotalPages,
  useLoadingFeed: () => mockLoadingFeed,
  useCommunityActions: () => ({ fetchPosts: mockFetchPosts }),
}));

// ── Connections selectors ──
const mockFetchAll = vi.fn();

vi.mock('../../store/connections/connectionSelectors', () => ({
  useConnectionActions: () => ({ fetchAll: mockFetchAll }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCommunity = () =>
  render(
    <MemoryRouter>
      <Community />
    </MemoryRouter>
  );

const mockPost = (id, overrides = {}) => ({
  _id: id,
  content: `Post content ${id}`,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Community Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPosts = [];
    mockPage = 1;
    mockTotalPages = 1;
    mockLoadingFeed = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCommunity()).not.toThrow();
    });

    it('renders MainLayout', () => {
      renderCommunity();
      expect(screen.getByTestId('main-layout')).toBeTruthy();
    });

    it('renders CreatePost', () => {
      renderCommunity();
      expect(screen.getByTestId('create-post')).toBeTruthy();
    });

    it('renders CoachingWidget in the sidebar', () => {
      renderCommunity();
      expect(screen.getByTestId('coaching-widget')).toBeTruthy();
    });

    it('renders StatsWidget in the sidebar', () => {
      renderCommunity();
      expect(screen.getByTestId('stats-widget')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows a spinner when loading with no posts yet', () => {
      mockLoadingFeed = true;
      mockPosts = [];
      renderCommunity();
      expect(document.querySelector('.MuiCircularProgress-root')).toBeTruthy();
    });

    it('does not show the empty state message while loading', () => {
      mockLoadingFeed = true;
      mockPosts = [];
      renderCommunity();
      expect(screen.queryByText('community.feed.empty')).toBeNull();
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows the empty feed message when there are no posts and not loading', () => {
      mockLoadingFeed = false;
      mockPosts = [];
      renderCommunity();
      expect(screen.getByText('community.feed.empty')).toBeTruthy();
    });
  });

  // ── Posts List ─────────────────────────────────────────────────────────────

  describe('Posts List', () => {
    it('renders a PostCard for each post', () => {
      mockPosts = [mockPost('1'), mockPost('2')];
      renderCommunity();
      expect(screen.getByTestId('post-card-1')).toBeTruthy();
      expect(screen.getByTestId('post-card-2')).toBeTruthy();
    });

    it('renders post content', () => {
      mockPosts = [mockPost('1', { content: 'Hello world' })];
      renderCommunity();
      expect(screen.getByText('Hello world')).toBeTruthy();
    });

    it('does not show the empty state message when posts exist', () => {
      mockPosts = [mockPost('1')];
      renderCommunity();
      expect(screen.queryByText('community.feed.empty')).toBeNull();
    });
  });

  // ── Load More ──────────────────────────────────────────────────────────────

  describe('Load More', () => {
    it('shows the load more button when there are more pages', () => {
      mockPosts = [mockPost('1')];
      mockPage = 1;
      mockTotalPages = 3;
      renderCommunity();
      expect(screen.getByText('community.feed.load_more')).toBeTruthy();
    });

    it('does not show the load more button when on the last page', () => {
      mockPosts = [mockPost('1')];
      mockPage = 2;
      mockTotalPages = 2;
      renderCommunity();
      expect(screen.queryByText('community.feed.load_more')).toBeNull();
    });

    it('calls fetchPosts(false) when load more is clicked', () => {
      mockPosts = [mockPost('1')];
      mockPage = 1;
      mockTotalPages = 2;
      renderCommunity();
      fireEvent.click(screen.getByText('community.feed.load_more'));
      expect(mockFetchPosts).toHaveBeenCalledWith(false);
    });

    it('disables the load more button while loading', () => {
      mockPosts = [mockPost('1')];
      mockPage = 1;
      mockTotalPages = 2;
      mockLoadingFeed = true;
      renderCommunity();
      const button = document.querySelector('button');
      expect(button.disabled).toBe(true);
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchPosts(true) on mount', () => {
      renderCommunity();
      expect(mockFetchPosts).toHaveBeenCalledWith(true);
    });

    it('calls fetchAll on mount', () => {
      renderCommunity();
      expect(mockFetchAll).toHaveBeenCalled();
    });

    it('calls fetchPosts and fetchAll only once each', () => {
      renderCommunity();
      expect(mockFetchPosts).toHaveBeenCalledTimes(1);
      expect(mockFetchAll).toHaveBeenCalledTimes(1);
    });
  });

});
