import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CoachService } from "../services/coach.service.js";
import { ClientProgressService } from "../services/clientProgress.service.js";
import { ApiError } from "../utils/ApiError.js";
import { toWhatsAppNumber } from "../utils/phone.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { Profile } from "../models/Profile.model.js";
import { eraseClient } from "../services/eraseClient.service.js";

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
 * @description Mark a client as a test client, or as a real one again
 * @route PATCH /api/v1/coach/clients/:id/test-client
 * @access Private (Coach)
 */
const setTestClient = asyncHandler(async (req, res) => {
    const customer = await CoachService.setTestClient(req.params.id, req.body.isTestClient);
    return res.status(200).json(new ApiResponse(200, customer, "Client updated"));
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
    const score = await CoachService.submitFeedback(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, score, "Feedback sent"));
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
 * @description The client's scores, totals and chart points between two days
 * @route GET /api/v1/coach/customer-progress/:id?from=2027-01-01&to=2027-01-31
 * @access Private (Coach)
 */
const getCustomerProgress = asyncHandler(async (req, res) => {
    const progress = await ClientProgressService.getProgress(req.params.id, req.query);
    return res.status(200).json(new ApiResponse(200, progress, "Success"));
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

const getCoachProfile = asyncHandler(async (req, res) => {
    const profile = await Profile.findOne({ userId: req.user._id }).lean();
    return res.status(200).json(new ApiResponse(200, profile || {}, "Coach profile fetched"));
});

const updateCoachProfile = asyncHandler(async (req, res) => {
    const { fullName, bio, experience, certifications, specializations, socialLinks, gender, age, fitnessGoal, phoneNumber, whatsappNumber } = req.body;
    if (fullName !== undefined && !String(fullName).trim()) throw new ApiError(400, "Full name cannot be empty");

    // Build update — skip empty strings so enum/Number fields don't fail validation
    const update = {};
    if (fullName    !== undefined)       update.fullName        = fullName;
    if (bio         !== undefined)       update.bio             = bio;
    if (fitnessGoal !== undefined)       update.fitnessGoal     = fitnessGoal;
    if (phoneNumber !== undefined)       update.phoneNumber     = phoneNumber;
    if (whatsappNumber !== undefined) {
        update.whatsappNumber = whatsappNumber ? toWhatsAppNumber(whatsappNumber) : "";
        if (update.whatsappNumber === null) throw new ApiError(400, "This is not a valid WhatsApp number", [{ code: "INVALID_WHATSAPP_NUMBER" }]);
    }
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

/** DELETE /api/v1/coach/clients/:id  The body repeats the client's email, so nobody is erased by mistake */
const deleteClient = asyncHandler(async (req, res) => {
    await eraseClient(req.params.id, req.body.email);
    return res.status(200).json(new ApiResponse(200, {}, "Client erased"));
});

export {
    deleteClient,
    getMyCustomers,
    getClientCounts,
    setClientBlocked,
    setTestClient,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    getCustomerProgress,
    getRecentActivity,
    updateCustomerProfile,
    getCoachLogs,
    updateLogStatus,
    getCoachProfile,
    updateCoachProfile,
};
