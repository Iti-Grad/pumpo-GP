import { create } from 'zustand';
import {
    fetchPostsService,
    createPostService,
    deletePostService,
    toggleLikeService,
    fetchCommentsService,
    addCommentService,
    deleteCommentService,
} from '../../services/community.service';

const useCommunityStore = create((set, get) => ({
    // Feed state
    posts: [],
    page: 1,
    totalPages: 1,
    loadingFeed: false,
    creating: false,

    // Comments keyed by postId: { docs, loading, page, totalPages }
    comments: {},

    // Fetch feed — reset=true on first load, false for "load more"
    fetchPosts: async (reset = false) => {
        const { page, loadingFeed } = get();
        if (loadingFeed) return;

        const nextPage = reset ? 1 : page;
        set({ loadingFeed: true });

        try {
            const res = await fetchPostsService(nextPage, 10);
            const { docs, totalPages, page: returnedPage } = res.data.data;

            set((state) => ({
                posts: reset ? docs : [...state.posts, ...docs],
                page: returnedPage,
                totalPages,
                loadingFeed: false,
            }));
        } catch {
            set({ loadingFeed: false });
        }
    },

    // Create a new post
    createPost: async (content, visibility, imageFile) => {
        set({ creating: true });
        try {
            let body;
            if (imageFile) {
                body = new FormData();
                body.append('content', content);
                body.append('visibility', visibility);
                body.append('image', imageFile);
            } else {
                body = { content, visibility };
            }

            const res = await createPostService(body);
            const newPost = res.data.data;

            set((state) => ({
                posts: [newPost, ...state.posts],
                creating: false,
            }));
            return newPost;
        } catch (err) {
            set({ creating: false });
            throw err;
        }
    },

    // Delete a post
    deletePost: async (postId) => {
        await deletePostService(postId);
        set((state) => ({
            posts: state.posts.filter((p) => p._id !== postId),
        }));
    },

    // Toggle like — optimistic update
    toggleLike: async (postId) => {
        set((state) => ({
            posts: state.posts.map((p) =>
                p._id === postId
                    ? {
                          ...p,
                          isLiked: !p.isLiked,
                          likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
                      }
                    : p
            ),
        }));

        try {
            await toggleLikeService(postId);
        } catch {
            // revert on failure
            set((state) => ({
                posts: state.posts.map((p) =>
                    p._id === postId
                        ? {
                              ...p,
                              isLiked: !p.isLiked,
                              likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
                          }
                        : p
                ),
            }));
        }
    },

    // Fetch comments for a post
    fetchComments: async (postId) => {
        set((state) => ({
            comments: {
                ...state.comments,
                [postId]: { ...(state.comments[postId] || {}), loading: true },
            },
        }));

        try {
            const res = await fetchCommentsService(postId, 1, 20);
            const { docs, totalPages, page } = res.data.data;

            set((state) => ({
                comments: {
                    ...state.comments,
                    [postId]: { docs, loading: false, page, totalPages },
                },
            }));
        } catch {
            set((state) => ({
                comments: {
                    ...state.comments,
                    [postId]: { ...(state.comments[postId] || {}), loading: false },
                },
            }));
        }
    },

    // Add a comment
    addComment: async (postId, content) => {
        const res = await addCommentService(postId, content);
        const newComment = res.data.data;

        set((state) => ({
            posts: state.posts.map((p) =>
                p._id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
            ),
            comments: {
                ...state.comments,
                [postId]: {
                    ...(state.comments[postId] || {}),
                    docs: [newComment, ...(state.comments[postId]?.docs || [])],
                },
            },
        }));
    },

    // Delete a comment
    deleteComment: async (postId, commentId) => {
        await deleteCommentService(commentId);

        set((state) => ({
            posts: state.posts.map((p) =>
                p._id === postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) } : p
            ),
            comments: {
                ...state.comments,
                [postId]: {
                    ...(state.comments[postId] || {}),
                    docs: (state.comments[postId]?.docs || []).filter((c) => c._id !== commentId),
                },
            },
        }));
    },
}));

export default useCommunityStore;
