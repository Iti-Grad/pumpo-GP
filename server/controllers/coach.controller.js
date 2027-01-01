import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CoachService } from "../services/coach.service.js";
import { ApiError } from "../utils/ApiError.js";
import Payment from "../models/Payment.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Fetch all customers linked to the logged-in coach
 * @route GET /api/v1/coach/my-customers
 * @access Private (Coach)
 */
const getMyCustomers = asyncHandler(async (req, res) => {
    const { search, status, page, limit } = req.query;
    const result = await CoachService.getMyCustomers({ search, status, page, limit });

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
    const customer = await CoachService.getCustomerDetails(req.params.id);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer details fetched successfully")
    );
});

/**
 * @description Number of clients in each state
 * @route GET /api/v1/coach/client-counts
 * @access Private (Coach)
 */
const getClientCounts = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, await CoachService.getClientCounts(), "Client counts fetched successfully")
    );
});

/**
 * @description Block a client from logging in, or unblock them
 * @route PATCH /api/v1/coach/clients/:id/block
 * @access Private (Coach)
 */
const setClientBlocked = asyncHandler(async (req, res) => {
    const customer = await CoachService.setClientBlocked(req.params.id, req.body);
    return res.status(200).json(
        new ApiResponse(200, customer, req.body.blocked ? "Client blocked" : "Client unblocked")
    );
});

/**
 * @description Fetch workout and nutrition logs for a specific customer
 * @route GET /api/v1/coach/customer-logs/:id
 * @access Private (Coach)
 */
const getCustomerLogs = asyncHandler(async (req, res) => {
    const { type, page, limit } = req.query;
    const logs = await CoachService.getCustomerLogs(req.params.id, { type, page, limit });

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

    const progress = await CoachService.getCustomerProgress(id, period);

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

const updateLogStatus = asyncHandler(async (req, res) => {
    const { type, id } = req.params;
    const { status } = req.body;

    if (!['pending', 'reviewed'].includes(status)) {
        throw new ApiError(400, "Status must be 'pending' or 'reviewed'");
    }

    const Model = type === 'nutrition' ? NutritionLog : WorkoutLog;
    const log = await Model.findById(id);

    if (!log) throw new ApiError(404, "Log not found");

    log.status = status;
    await log.save();

    return res.status(200).json(new ApiResponse(200, { _id: log._id, status: log.status }, "Log status updated"));
});

const getCoachLogs = asyncHandler(async (req, res) => {
    const { type = 'workout', clientId, page = 1, limit = 20, status } = req.query;

    const filter = {};
    if (clientId) filter.userId = clientId;
    if (status && status !== 'all') filter.status = status;

    const populate = {
        path: 'userId',
        select: 'username email',
        populate: { path: 'profile', select: 'fullName avatar' }
    };
    const opts = { page: Number(page), limit: Number(limit), sort: { date: -1 }, populate, lean: true };

    const Model = type === 'nutrition' ? NutritionLog : WorkoutLog;
    const data = await Model.paginate(filter, opts);

    return res.status(200).json(
        new ApiResponse(200, {
            docs:  data.docs,
            total: data.totalDocs,
            page:  data.page,
            pages: data.totalPages,
        }, 'Logs retrieved')
    );
});

const getCoachPayments = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, status } = req.query;
    const filter = { coachId: req.user._id };
    if (status && status !== 'all') filter.status = status;

    const populate = {
        path: 'userId',
        select: 'username email',
        populate: { path: 'profile', select: 'fullName avatar' }
    };

    const [docs, total] = await Promise.all([
        Payment.find(filter)
            .populate(populate)
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit))
            .lean(),
        Payment.countDocuments(filter)
    ]);

    const totalRevenue = await Payment.aggregate([
        { $match: { coachId: req.user._id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    return res.status(200).json(
        new ApiResponse(200, {
            docs,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            totalRevenue: totalRevenue[0]?.total || 0
        }, 'Coach payments retrieved')
    );
});

const getCoachProfile = asyncHandler(async (req, res) => {
    const profile = await Profile.findOne({ userId: req.user._id }).lean();
    return res.status(200).json(new ApiResponse(200, profile || {}, "Coach profile fetched"));
});

const updateCoachProfile = asyncHandler(async (req, res) => {
    const { fullName, bio, experience, certifications, specializations, socialLinks, gender, age, fitnessGoal, phoneNumber } = req.body;
    if (fullName !== undefined && !String(fullName).trim()) throw new ApiError(400, "Full name cannot be empty");

    // Build update — skip empty strings so enum/Number fields don't fail validation
    const update = {};
    if (fullName    !== undefined)       update.fullName        = fullName;
    if (bio         !== undefined)       update.bio             = bio;
    if (fitnessGoal !== undefined)       update.fitnessGoal     = fitnessGoal;
    if (phoneNumber !== undefined)       update.phoneNumber     = phoneNumber;
    if (gender      && gender !== '')    update.gender          = gender;
    if (age         !== '' && age != null)  update.age          = Number(age);
    if (experience  !== '' && experience != null) update.experience = Number(experience);
    if (Array.isArray(certifications))   update.certifications  = certifications;
    if (Array.isArray(specializations))  update.specializations = specializations;
    if (socialLinks !== undefined)       update.socialLinks     = socialLinks;

    const profile = await Profile.findOneAndUpdate(
        { userId: req.user._id },
        { $set: update },
        { new: true }
    );
    if (!profile) throw new ApiError(404, "Profile not found");
    return res.status(200).json(new ApiResponse(200, profile, "Profile updated successfully"));
});

export {
    getMyCustomers,
    getClientCounts,
    setClientBlocked,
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
    getCoachPaymentById,
    getCoachLogs,
    updateLogStatus,
    getCoachProfile,
    updateCoachProfile,
};
