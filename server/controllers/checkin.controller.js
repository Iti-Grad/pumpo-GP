import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CheckInService } from "../services/checkin.service.js";
import { NotificationService } from "../services/notification.service.js";
import { ClientService } from "../services/client.service.js";
import { Profile } from "../models/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { between } from "../utils/days.js";

/**
 * @description Submit customer check-in questionnaire
 * @route POST /api/v1/checkin
 * @access Private (Customer only)
 */
const submitCheckin = asyncHandler(async (req, res) => {
    if (req.user.role !== "Customer") {
        throw new ApiError(403, "Only customers can submit weekly check-ins");
    }

    const checkin = await CheckInService.submitCheckin(req.user._id, req.body);

    const coachId = await ClientService.getCoachId();
    if (coachId) {
        const customerProfile = await Profile.findOne({ userId: req.user._id });
        const displayName = customerProfile?.fullName || req.user.username || "Client";
        
        await NotificationService.sendNotification(
            coachId,
            req.user._id,
            'CHECKIN_SUBMITTED',
            'Weekly Check-In Submitted',
            `${displayName} submitted their weekly check-in.`,
            { checkInId: checkin._id }
        ).catch(err => console.error("Weekly checkin submission notification failed:", err.message));
    }

    return res.status(201).json(new ApiResponse(201, checkin, "Check-in submitted successfully"));
});

/**
 * @description Get check-ins list with RBAC
 * @route GET /api/v1/checkin
 */
const getCheckins = asyncHandler(async (req, res) => {
    const { userId, page, limit, from, to } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (userId) {
        filter = { userId: userId };
    }

    const result = await CheckInService.getCheckins({ ...filter, ...between("createdAt", { from, to }) }, { page, limit });
    return res.status(200).json(new ApiResponse(200, result, "Check-ins retrieved successfully"));
});

/**
 * @description Get check-in details by ID
 * @route GET /api/v1/checkin/:id
 */
const getCheckinById = asyncHandler(async (req, res) => {
    const checkin = await CheckInService.getCheckinById(req.params.id);
    return res.status(200).json(new ApiResponse(200, checkin, "Check-in details retrieved successfully"));
});

/**
 * @description Update check-in record
 * @route PATCH /api/v1/checkin/:id
 */
const updateCheckin = asyncHandler(async (req, res) => {
    const checkin = await CheckInService.updateCheckin(req.params.id, req.body);
    return res.status(200).json(new ApiResponse(200, checkin, "Check-in updated successfully"));
});

/**
 * @description Delete check-in record (cascading removal handled in service)
 * @route DELETE /api/v1/checkin/:id
 */
const deleteCheckin = asyncHandler(async (req, res) => {
    await CheckInService.deleteCheckin(req.params.id);
    return res.status(200).json(new ApiResponse(200, {}, "Check-in deleted successfully"));
});

export {
    submitCheckin,
    getCheckins,
    getCheckinById,
    updateCheckin,
    deleteCheckin
};
