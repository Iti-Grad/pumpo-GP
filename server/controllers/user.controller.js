import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { UserService } from "../services/user.service.js";
import { ClientService } from "../services/client.service.js";

const getCoaches = asyncHandler(async (req, res) => {
    const { page, limit, search } = req.query;
    const data = await UserService.getCoaches({ page, limit, search });
    return res.status(200).json(new ApiResponse(200, data, "Coaches retrieved successfully"));
});

const getCoachById = asyncHandler(async (req, res) => {
    const coach = await UserService.getCoachById(req.params.id);
    return res.status(200).json(new ApiResponse(200, coach, "Coach retrieved successfully"));
});

/**
 * @description User Profile and Wishlist Controller
 */
const getProfile = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, await ClientService.describeAccount(req.user), "User profile fetched successfully")
    );
});

const updateProfile = asyncHandler(async (req, res) => {
    const user = await UserService.updateProfile(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, await ClientService.describeAccount(user), "Profile updated successfully"));
});

const updateAddress = asyncHandler(async (req, res) => {
    const addresses = await UserService.updateAddress(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, addresses, "Address updated successfully"));
});

const uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new ApiError(400, "No file uploaded");
    }

    const user = await UserService.uploadAvatar(req.user._id, req.file);
    return res.status(200).json(new ApiResponse(200, await ClientService.describeAccount(user), "Avatar uploaded successfully"));
});

export {
    getProfile,
    updateProfile,
    updateAddress,    
    uploadAvatar,
    getCoaches,
    getCoachById,
};
