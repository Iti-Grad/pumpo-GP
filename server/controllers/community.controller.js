import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { CommunityService } from "../services/community.service.js";

/**
 * @route GET /api/v1/community/posts
 */
const getPosts = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await CommunityService.getPosts({ _id: req.user._id, role: req.user.role }, { page, limit });
    return res.status(200).json(new ApiResponse(200, result, "Posts fetched successfully"));
});

/**
 * @route GET /api/v1/community/posts/:id
 */
const getPostById = asyncHandler(async (req, res) => {
    const post = await CommunityService.getPostById(req.params.id, req.user._id);
    return res.status(200).json(new ApiResponse(200, post, "Post fetched successfully"));
});

/**
 * @route POST /api/v1/community/posts
 */
const createPost = asyncHandler(async (req, res) => {
    const { content, visibility } = req.body;
    if (!content?.trim()) throw new ApiError(400, "Post content is required");

    const post = await CommunityService.createPost(req.user._id, { content, visibility }, req.file || null);
    return res.status(201).json(new ApiResponse(201, post, "Post created successfully"));
});

/**
 * @route PATCH /api/v1/community/posts/:id
 */
const updatePost = asyncHandler(async (req, res) => {
    const { content, visibility } = req.body;
    if (content !== undefined && !content?.trim()) throw new ApiError(400, "Post content cannot be empty");

    const post = await CommunityService.updatePost(req.params.id, { content, visibility });
    return res.status(200).json(new ApiResponse(200, post, "Post updated successfully"));
});

/**
 * @route DELETE /api/v1/community/posts/:id
 */
const deletePost = asyncHandler(async (req, res) => {
    await CommunityService.deletePost(req.params.id);
    return res.status(200).json(new ApiResponse(200, {}, "Post deleted successfully"));
});

/**
 * @route POST /api/v1/community/posts/:id/like
 */
const toggleLike = asyncHandler(async (req, res) => {
    const result = await CommunityService.toggleLike(req.params.id, req.user._id);
    return res.status(200).json(new ApiResponse(200, result, "Like toggled successfully"));
});

/**
 * @route GET /api/v1/community/posts/:id/comments
 */
const getComments = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await CommunityService.getComments(req.params.id, { page, limit });
    return res.status(200).json(new ApiResponse(200, result, "Comments fetched successfully"));
});

/**
 * @route POST /api/v1/community/posts/:id/comments
 */
const addComment = asyncHandler(async (req, res) => {
    const { content } = req.body;
    if (!content?.trim()) throw new ApiError(400, "Comment content is required");

    const comment = await CommunityService.addComment(req.params.id, req.user._id, content);
    return res.status(201).json(new ApiResponse(201, comment, "Comment added successfully"));
});

/**
 * @route DELETE /api/v1/community/comments/:id
 */
const deleteComment = asyncHandler(async (req, res) => {
    await CommunityService.deleteComment(req.params.id, req.user._id);
    return res.status(200).json(new ApiResponse(200, {}, "Comment deleted successfully"));
});

export {
    getPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    getComments,
    addComment,
    deleteComment
};
