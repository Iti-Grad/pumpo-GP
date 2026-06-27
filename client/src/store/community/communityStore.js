import { create } from 'zustand';
import useAuthStore from '../auth/authStore';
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

    // ── Socket subscription helpers ───────────────────────────────────────────

    // Call when opening a post's comment section to receive real-time events
    subscribeToPost: (postId) => {
        // Import lazily to avoid circular dependency at module load
        import('../coach/notifications/notificationStore').then(({ default: useNotificationStore }) => {
            const socket = useNotificationStore.getState().socket;
            if (socket) socket.emit('join_post_room', { postId });
        });
    },

    unsubscribeFromPost: (postId) => {
        import('../coach/notifications/notificationStore').then(({ default: useNotificationStore }) => {
            const socket = useNotificationStore.getState().socket;
            if (socket) socket.emit('leave_post_room', { postId });
        });
    },

    // ── Real-time event handlers (called by notificationStore socket listeners) ─

    handleNewPost: (post) => {
        set((state) => {
            // Ignore if already in feed (e.g. creator already added it)
            if (state.posts.some((p) => p._id.toString() === post._id.toString())) return state;
            return { posts: [post, ...state.posts] };
        });
    },

    // Update like count for a post liked by another user
    handlePostLiked: ({ postId, likesCount, likedByUserId }) => {
        const currentUserId = useAuthStore.getState().user?._id?.toString();
        // Skip if it was our own action — already handled by optimistic update
        if (likedByUserId === currentUserId) return;
        set((state) => ({
            posts: state.posts.map((p) =>
                p._id.toString() === postId ? { ...p, likesCount } : p
            ),
        }));
    },

    // Prepend a new comment arriving from another user in real-time
    handleCommentAdded: ({ postId, comment }) => {
        const currentUserId = useAuthStore.getState().user?._id?.toString();
        // Skip if it's our own comment — already added by addComment()
        if (comment.author?._id?.toString() === currentUserId) return;

        set((state) => ({
            posts: state.posts.map((p) =>
                p._id.toString() === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
            ),
            comments: {
                ...state.comments,
                [postId]: state.comments[postId]
                    ? {
                          ...state.comments[postId],
                          docs: [comment, ...(state.comments[postId].docs || [])],
                      }
                    : undefined,
            },
        }));
    },

    handleCommentDeleted: ({ postId, commentId }) => {
        set((state) => {
            const postComments = state.comments[postId];
            // Only update comments[postId] if we currently have it loaded
            const updatedComments = postComments
                ? {
                      ...state.comments,
                      [postId]: {
                          ...postComments,
                          docs: postComments.docs.filter((c) => c._id.toString() !== commentId),
                      },
                  }
                : state.comments;

            return {
                posts: state.posts.map((p) =>
                    p._id.toString() === postId
                        ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) }
                        : p
                ),
                comments: updatedComments,
            };
        });
    },

    handlePostDeleted: ({ postId }) => {
        set((state) => ({
            posts: state.posts.filter((p) => p._id.toString() !== postId),
        }));
    },
}));

export default useCommunityStore;
