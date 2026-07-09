import useCommunityStore from './communityStore';

export const usePosts = () => useCommunityStore((s) => s.posts);
export const useFeedPage = () => useCommunityStore((s) => s.page);
export const useFeedTotalPages = () => useCommunityStore((s) => s.totalPages);
export const useLoadingFeed = () => useCommunityStore((s) => s.loadingFeed);
export const useCreating = () => useCommunityStore((s) => s.creating);
export const usePostComments = (postId) => useCommunityStore((s) => s.comments[postId]);

export const useCommunityActions = () => {
    const fetchPosts = useCommunityStore((s) => s.fetchPosts);
    const createPost = useCommunityStore((s) => s.createPost);
    const updatePost = useCommunityStore((s) => s.updatePost);
    const deletePost = useCommunityStore((s) => s.deletePost);
    const toggleLike = useCommunityStore((s) => s.toggleLike);
    const fetchComments = useCommunityStore((s) => s.fetchComments);
    const addComment = useCommunityStore((s) => s.addComment);
    const deleteComment = useCommunityStore((s) => s.deleteComment);
    return { fetchPosts, createPost, updatePost, deletePost, toggleLike, fetchComments, addComment, deleteComment };
};
