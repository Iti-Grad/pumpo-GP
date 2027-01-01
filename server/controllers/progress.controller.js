import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { between } from "../utils/days.js";
import { ProgressService } from "../services/progress.service.js";

/**
 * @description Upload/Create progress photo
 * @route POST /api/v1/progress
 * @access Private (Customer only)
 */
const createProgressPhoto = asyncHandler(async (req, res) => {
    if (req.user.role !== "Customer") {
        throw new ApiError(403, "Only customers can upload progress photos");
    }

    const { front, side, back } = req.files ?? {};
    if (!front || !side || !back) throw new ApiError(400, "Add all three photos: front, side and back");
    const photo = await ProgressService.createProgressPhoto(req.user._id, { front: front[0], side: side[0], back: back[0] });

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
    const { userId, page, limit, from, to } = req.query;
    let filter = {};

    if (req.user.role === "Customer") {
        filter = { userId: req.user._id };
    } else if (userId) {
        filter = { userId: userId };
    }

    const result = await ProgressService.getProgressPhotos({ ...filter, ...between("date", { from, to }) }, { page, limit });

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
