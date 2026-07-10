import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { AdminService } from "../services/admin.service.js";
import { CommunityService } from "../services/community.service.js";

/**
 * @description Dashboard summary stats + recent activity
 * @route GET /api/v1/admin/summary
 */
const getAdminSummary = asyncHandler(async (req, res) => {
    const data = await AdminService.getSummary();
    return res.status(200).json(new ApiResponse(200, data, "Admin summary retrieved successfully"));
});

/**
 * @description Get all users with pagination and filters
 * @route GET /api/v1/admin/users
 * @query page, limit, role, search
 */
const getAllUsers = asyncHandler(async (req, res) => {
    const { page, limit, role, search } = req.query;
    const data = await AdminService.getAllUsers({ page, limit, role, search });
    return res.status(200).json(new ApiResponse(200, data, "Users retrieved successfully"));
});

/**
 * @description Get a single user's full details
 * @route GET /api/v1/admin/users/:id
 */
const getUserById = asyncHandler(async (req, res) => {
    const user = await AdminService.getUserById(req.params.id);
    return res.status(200).json(new ApiResponse(200, user, "User details retrieved successfully"));
});

/**
 * @description Update user status (soft delete, restrict, unrestrict)
 * @route PATCH /api/v1/admin/users/:id/status
 */
const updateUserStatus = asyncHandler(async (req, res) => {
    const { isDeleted, isRestricted, restrictionReason } = req.body;
    const user = await AdminService.updateUserStatus(req.params.id, { isDeleted, isRestricted, restrictionReason }, req.user._id);
    return res.status(200).json(new ApiResponse(200, user, "User status updated successfully"));
});

/**
 * @description Permanently delete a user and their owned data (irreversible)
 * @route DELETE /api/v1/admin/users/:id
 * @body confirm — must exactly equal the user's username
 */
const hardDeleteUser = asyncHandler(async (req, res) => {
    await AdminService.hardDeleteUser(req.params.id, req.body.confirm, req.user._id);
    return res.status(200).json(new ApiResponse(200, {}, "User permanently deleted"));
});

/**
 * @description Get all payments with pagination and optional status filter
 * @route GET /api/v1/admin/payments
 * @query page, limit, status
 */
const getAllPayments = asyncHandler(async (req, res) => {
    const { page, limit, status } = req.query;
    const data = await AdminService.getAllPayments({ page, limit, status });
    return res.status(200).json(new ApiResponse(200, data, "Payments retrieved successfully"));
});

/**
 * @description Get a single payment's full details
 * @route GET /api/v1/admin/payments/:id
 */
const getPaymentById = asyncHandler(async (req, res) => {
    const payment = await AdminService.getPaymentById(req.params.id);
    return res.status(200).json(new ApiResponse(200, payment, "Payment details retrieved successfully"));
});

/**
 * @description Get all coaches with client count and revenue stats
 * @route GET /api/v1/admin/coaches
 * @query page, limit, search
 */
const getAllCoaches = asyncHandler(async (req, res) => {
    const { page, limit, search } = req.query;
    const data = await AdminService.getAllCoaches({ page, limit, search });
    return res.status(200).json(new ApiResponse(200, data, "Coaches retrieved successfully"));
});

/**
 * @description Get full coach profile with stats
 * @route GET /api/v1/admin/coaches/:id
 */
const getCoachById = asyncHandler(async (req, res) => {
    const coach = await AdminService.getCoachById(req.params.id);
    return res.status(200).json(new ApiResponse(200, coach, "Coach details retrieved successfully"));
});

/**
 * @description Update coach status (restrict/unrestrict/soft delete)
 * @route PATCH /api/v1/admin/coaches/:id/status
 */
const updateCoachStatus = asyncHandler(async (req, res) => {
    const { isDeleted, isRestricted, restrictionReason } = req.body;
    const coach = await AdminService.updateCoachStatus(req.params.id, { isDeleted, isRestricted, restrictionReason }, req.user._id);
    return res.status(200).json(new ApiResponse(200, coach, "Coach status updated successfully"));
});

/**
 * @description Revenue analytics grouped by period
 * @route GET /api/v1/admin/revenue-stats
 * @query period (daily | weekly | monthly)
 */
const getRevenueStats = asyncHandler(async (req, res) => {
    const { period } = req.query;
    const data = await AdminService.getRevenueStats(period);
    return res.status(200).json(new ApiResponse(200, data, "Revenue stats retrieved successfully"));
});

/**
 * @description User registration growth grouped by period
 * @route GET /api/v1/admin/user-growth
 * @query period (daily | weekly | monthly)
 */
const getUserGrowthStats = asyncHandler(async (req, res) => {
    const { period } = req.query;
    const data = await AdminService.getUserGrowthStats(period);
    return res.status(200).json(new ApiResponse(200, data, "User growth stats retrieved successfully"));
});

/**
 * @description Manually assign/grant subscription to customer
 * @route POST /api/v1/admin/subscriptions/assign
 */
const manualAssignSubscription = asyncHandler(async (req, res) => {
    const { customerId, coachId, packageId, durationDays } = req.body;
    if (!customerId || !coachId) {
        throw new ApiError(400, "Customer ID and Coach ID are required");
    }
    const sub = await AdminService.manualAssignSubscription({ customerId, coachId, packageId, durationDays });
    return res.status(201).json(new ApiResponse(201, sub, "Subscription manually assigned successfully"));
});

/**
 * @description Transfer customer subscription to another coach
 * @route POST /api/v1/admin/subscriptions/transfer
 */
const transferSubscription = asyncHandler(async (req, res) => {
    const { customerId, newCoachId } = req.body;
    if (!customerId || !newCoachId) {
        throw new ApiError(400, "Customer ID and new Coach ID are required");
    }
    const sub = await AdminService.transferSubscription(customerId, newCoachId);
    return res.status(200).json(new ApiResponse(200, sub, "Subscription transferred successfully"));
});

/**
 * @description Cancel active subscription for a customer immediately
 * @route POST /api/v1/admin/subscriptions/cancel
 */
const cancelSubscription = asyncHandler(async (req, res) => {
    const { customerId } = req.body;
    if (!customerId) {
        throw new ApiError(400, "Customer ID is required");
    }
    const sub = await AdminService.cancelSubscription(customerId);
    return res.status(200).json(new ApiResponse(200, sub, "Subscription cancelled successfully"));
});

// ── AI Analysis ───────────────────────────────────────────────────────────────

/**
 * @description Aggregate stats for the analytics dashboard (total analyses, average adherence, risk breakdown)
 * @route GET /api/v1/admin/analyses/stats
 */
const getAnalysisStats = asyncHandler(async (req, res) => {
    const data = await AdminService.getAnalysisStats();
    return res.status(200).json(new ApiResponse(200, data, "Analysis stats retrieved successfully"));
});

/**
 * @description Paginated list of AI-generated check-in analyses
 * @route GET /api/v1/admin/analyses
 * @query page, limit, riskLevel, search
 */
const getAllAnalyses = asyncHandler(async (req, res) => {
    const { page, limit, riskLevel, search } = req.query;
    const data = await AdminService.getAllAnalyses({ page, limit, riskLevel, search });
    return res.status(200).json(new ApiResponse(200, data, "Analyses retrieved successfully"));
});

/**
 * @description Full detail of a single AI-generated analysis
 * @route GET /api/v1/admin/analyses/:id
 */
const getAnalysisById = asyncHandler(async (req, res) => {
    const data = await AdminService.getAnalysisById(req.params.id);
    return res.status(200).json(new ApiResponse(200, data, "Analysis retrieved successfully"));
});

// ── Community (posts / comments) ─────────────────────────────────────────────

const adminGetAllPosts = asyncHandler(async (req, res) => {
    const { page, limit, userSearch, visibility, search } = req.query;
    const data = await CommunityService.adminGetAllPosts({ page, limit, userSearch, visibility, search });
    return res.status(200).json(new ApiResponse(200, data, "Posts retrieved successfully"));
});

const adminGetPostById = asyncHandler(async (req, res) => {
    const post = await CommunityService.adminGetPostById(req.params.id);
    return res.status(200).json(new ApiResponse(200, post, "Post retrieved successfully"));
});

const adminDeletePost = asyncHandler(async (req, res) => {
    await CommunityService.deletePost(req.params.id);
    return res.status(200).json(new ApiResponse(200, {}, "Post deleted successfully"));
});

const adminGetPostComments = asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const data = await CommunityService.getComments(req.params.id, { page, limit });
    return res.status(200).json(new ApiResponse(200, data, "Comments retrieved successfully"));
});

const adminDeleteComment = asyncHandler(async (req, res) => {
    await CommunityService.deleteComment(req.params.id);
    return res.status(200).json(new ApiResponse(200, {}, "Comment deleted successfully"));
});

export {
    getAdminSummary,
    getAllUsers,
    getUserById,
    updateUserStatus,
    hardDeleteUser,
    getAllPayments,
    getPaymentById,
    getAllCoaches,
    getCoachById,
    updateCoachStatus,
    getRevenueStats,
    getUserGrowthStats,
    manualAssignSubscription,
    transferSubscription,
    cancelSubscription,
    getAnalysisStats,
    getAllAnalyses,
    getAnalysisById,
    adminGetAllPosts,
    adminGetPostById,
    adminDeletePost,
    adminGetPostComments,
    adminDeleteComment
};
