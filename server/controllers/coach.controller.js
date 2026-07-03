import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CoachService } from "../services/coach.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * @description Fetch all customers linked to the logged-in coach
 * @route GET /api/v1/coach/my-customers
 * @access Private (Coach)
 */
const getMyCustomers = asyncHandler(async (req, res) => {
    const { search, status, page, limit } = req.query;
    const result = await CoachService.getMyCustomers(req.user._id, { search, status, page, limit });

    return res.status(200).json(
        new ApiResponse(200, result, "Customers fetched successfully")
    );
});

/**
 * @description Get full profile data for a specific customer
 * @route GET /api/v1/coach/customer-details/:id
 * @access Private (Coach)
 */
const getCustomerDetails = asyncHandler(async (req, res) => {
    const customer = await CoachService.getCustomerDetails(req.params.id, req.user._id);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer details fetched successfully")
    );
});

/**
 * @description Fetch workout and nutrition logs for a specific customer
 * @route GET /api/v1/coach/customer-logs/:id
 * @access Private (Coach)
 */
const getCustomerLogs = asyncHandler(async (req, res) => {
    const { type, page, limit } = req.query;
    const logs = await CoachService.getCustomerLogs(req.params.id, req.user._id, { type, page, limit });

    return res.status(200).json(
        new ApiResponse(200, logs, "Customer logs fetched successfully")
    );
});

/**
 * @description Submit a weekly adherence score and feedback for a customer
 * @route POST /api/v1/coach/adherence-score
 * @access Private (Coach)
 */
const submitAdherenceScore = asyncHandler(async (req, res) => {
    const { userId, checkInId, weekStartDate, workoutAdherence, nutritionAdherence, aiFeedback } = req.body;

    if (!userId || !weekStartDate) {
        throw new ApiError(400, "User ID and Week Start Date are required");
    }

    const score = await CoachService.submitAdherenceScore(req.user._id, {
        userId,
        checkInId,
        weekStartDate,
        workoutAdherence,
        nutritionAdherence,
        aiFeedback
    });

    return res.status(201).json(
        new ApiResponse(201, score, "Adherence score submitted successfully")
    );
});

/**
 * @description Return quick stats for the coach dashboard
 * @route GET /api/v1/coach/dashboard-summary
 * @access Private (Coach)
 */
const getDashboardSummary = asyncHandler(async (req, res) => {
    const summary = await CoachService.getDashboardSummary(req.user._id);

    return res.status(200).json(
        new ApiResponse(200, summary, "Dashboard summary fetched successfully")
    );
});

/**
 * @description Specialized analytics route for Appsmith Charts
 * @route GET /api/v1/coach/customer-progress/:id
 */
const getCustomerProgress = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { period } = req.query;

    const progress = await CoachService.getCustomerProgress(id, req.user._id, period);

    return res.status(200).json(
        new ApiResponse(200, progress, "Customer progress analytics fetched successfully")
    );
});

/**
 * @description Fetch a unified feed of recent actions taken by the coach's clients
 * @route GET /api/v1/coach/recent-activity
 * @access Private (Coach)
 */
const getRecentActivity = asyncHandler(async (req, res) => {
    const activities = await CoachService.getRecentActivity(req.user._id);

    return res.status(200).json(
        new ApiResponse(200, activities, "Recent activity fetched successfully")
    );
});

/**
 * @description Update a customer's fitness profile (age, goals, medical conditions, etc.)
 * @route PATCH /api/v1/coach/customer-profile/:id
 * @access Private (Coach)
 */
const updateCustomerProfile = asyncHandler(async (req, res) => {
    const customer = await CoachService.updateCustomerProfile(req.params.id, req.user._id, req.body);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer profile updated successfully")
    );
});

/**
 * @description Create a subscription package for a coach
 * @route POST /api/v1/coach/packages
 * @access Private (Coach)
 */
const createPackage = asyncHandler(async (req, res) => {
    const pkg = await CoachService.createPackage(req.user._id, req.body);
    return res.status(201).json(
        new ApiResponse(201, pkg, "Subscription package created successfully")
    );
});

/**
 * @description Update subscription package
 * @route PATCH /api/v1/coach/packages/:id
 * @access Private (Coach)
 */
const updatePackage = asyncHandler(async (req, res) => {
    const pkg = await CoachService.updatePackage(req.params.id, req.user._id, req.body);
    return res.status(200).json(
        new ApiResponse(200, pkg, "Subscription package updated successfully")
    );
});

/**
 * @description Get coach's own packages
 * @route GET /api/v1/coach/packages
 * @access Private (Coach)
 */
const getMyPackages = asyncHandler(async (req, res) => {
    const packages = await CoachService.getMyPackages(req.user._id);
    return res.status(200).json(
        new ApiResponse(200, packages, "Packages retrieved successfully")
    );
});

/**
 * @description Get a coach's active packages publicly (for clients)
 * @route GET /api/v1/coach/packages/public/:coachId
 * @access Private (Authenticated)
 */
const getCoachPackagesPublic = asyncHandler(async (req, res) => {
    const packages = await CoachService.getCoachPackagesPublic(req.params.coachId);
    return res.status(200).json(
        new ApiResponse(200, packages, "Public packages retrieved successfully")
    );
});

/**
 * @description Fetch all payments received by the coach (with pagination)
 * @route GET /api/v1/coach/payments
 * @access Private (Coach)
 */
const getCoachPayments = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { status } = req.query;

    const result = await CoachService.getCoachPayments(req.user._id, { page, limit, status });

    return res.status(200).json(
        new ApiResponse(200, result, "Payments retrieved successfully")
    );
});

/**
 * @description Fetch a specific payment by ID if it belongs to this coach
 * @route GET /api/v1/coach/payments/:id
 * @access Private (Coach)
 */
const getCoachPaymentById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const payment = await CoachService.getCoachPaymentById(req.user._id, id);

    return res.status(200).json(
        new ApiResponse(200, payment, "Payment details retrieved successfully")
    );
});

export {
    getMyCustomers,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    getCustomerProgress,
    getRecentActivity,
    updateCustomerProfile,
    createPackage,
    updatePackage,
    getMyPackages,
    getCoachPackagesPublic,
    getCoachPayments,
    getCoachPaymentById
};
