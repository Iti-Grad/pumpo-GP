import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Community from './Community';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => key,
    isRTL: false,
  }),
}));

vi.mock('../components/layout/MainLayout', () => ({
  default: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

vi.mock('../components/community/CreatePost', () => ({
  default: () => <div data-testid="create-post" />,
}));

vi.mock('../components/community/PostCard', () => ({
  default: ({ post }) => <div data-testid={`post-card-${post.id}`} />,
}));

vi.mock('../components/community/CoachingWidget', () => ({
  default: () => <div data-testid="coaching-widget" />,
}));

vi.mock('../components/community/StatsWidget', () => ({
  default: () => <div data-testid="stats-widget" />,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderCommunity = () =>
  render(
    <MemoryRouter>
      <Community />
    </MemoryRouter>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Community Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders inside MainLayout', () => {
      renderCommunity();
      expect(screen.getByTestId('main-layout')).toBeInTheDocument();
    });

    it('renders CreatePost component', () => {
      renderCommunity();
      expect(screen.getByTestId('create-post')).toBeInTheDocument();
    });

    it('renders CoachingWidget in sidebar', () => {
      renderCommunity();
      expect(screen.getByTestId('coaching-widget')).toBeInTheDocument();
    });

    it('renders StatsWidget in sidebar', () => {
      renderCommunity();
      expect(screen.getByTestId('stats-widget')).toBeInTheDocument();
    });
  });

  // ── Posts ──────────────────────────────────────────────────────────────────

  describe('Posts', () => {
    it('renders exactly 2 posts', () => {
      renderCommunity();
      expect(screen.getByTestId('post-card-1')).toBeInTheDocument();
      expect(screen.getByTestId('post-card-2')).toBeInTheDocument();
    });

    it('renders post 1', () => {
      renderCommunity();
      expect(screen.getByTestId('post-card-1')).toBeInTheDocument();
    });

    it('renders post 2', () => {
      renderCommunity();
      expect(screen.getByTestId('post-card-2')).toBeInTheDocument();
    });

    it('does not render a non-existent post 3', () => {
      renderCommunity();
      expect(screen.queryByTestId('post-card-3')).not.toBeInTheDocument();
    });
  });

  // ── Layout Structure ───────────────────────────────────────────────────────

  describe('Layout Structure', () => {
    it('renders feed and sidebar inside layout', () => {
      renderCommunity();
      expect(screen.getByTestId('main-layout')).toBeInTheDocument();
      expect(screen.getByTestId('create-post')).toBeInTheDocument();
      expect(screen.getByTestId('coaching-widget')).toBeInTheDocument();
      expect(screen.getByTestId('stats-widget')).toBeInTheDocument();
    });

    it('renders all components together without crashing', () => {
      expect(() => renderCommunity()).not.toThrow();
    });
  });

});
