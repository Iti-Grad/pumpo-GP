import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { ProgressService } from "../services/progress.service.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Upload/Create progress photo
 * @route POST /api/v1/progress
 * @access Private (Customer only)
 */
const createProgressPhoto = asyncHandler(async (req, res) => {
    if (req.user.role !== "Customer") {
        throw new ApiError(403, "Only customers can upload progress photos");
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    const coachId = profile?.coachId || null;

    const photo = await ProgressService.createProgressPhoto({
        userId: req.user._id,
        coachId,
        ...req.body
    });

    return res.status(201).json(
        new ApiResponse(201, photo, "Progress photo uploaded successfully")
    );
});

/**
 * @description Get all progress photos with role-based filtering
 * @route GET /api/v1/progress
 * @access Private
 */
const getProgressPhotos = asyncHandler(async (req, res) => {
    const { userId, page, limit } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
        if (userId) filter.userId = userId;
    } else if (req.user.role === "Admin" && userId) {
        filter = { userId };
    }

    const result = await ProgressService.getProgressPhotos(filter, { page, limit });

    return res.status(200).json(
        new ApiResponse(200, result, "Progress photos retrieved successfully")
    );
});

/**
 * @description Get progress photo by ID
 * @route GET /api/v1/progress/:id
 * @access Private
 */
const getProgressPhotoById = asyncHandler(async (req, res) => {
    const photo = await ProgressService.getProgressPhotoById(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, photo, "Progress photo retrieved successfully")
    );
});

/**
 * @description Delete progress photo
 * @route DELETE /api/v1/progress/:id
 * @access Private
 */
const deleteProgressPhoto = asyncHandler(async (req, res) => {
    await ProgressService.deleteProgressPhoto(req.params.id);
    return res.status(200).json(
        new ApiResponse(200, {}, "Progress photo deleted successfully")
    );
});

export {
    createProgressPhoto,
    getProgressPhotos,
    getProgressPhotoById,
    deleteProgressPhoto
};
