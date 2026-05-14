import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { UserService } from "../services/user.service.js";
import { User } from "../models/User.model.js";

/**
 * @description User Profile and Wishlist Controller
 */
const getProfile = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, "User profile fetched successfully")
    );
});

const updateProfile = asyncHandler(async (req, res) => {
    const user = await UserService.updateProfile(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, user, "Profile updated successfully"));
});

const updateAddress = asyncHandler(async (req, res) => {
    const addresses = await UserService.updateAddress(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, addresses, "Address updated successfully"));
});

const getAllUsersAdmin = asyncHandler(async (req, res) => {
    const users = await UserService.getAllUsersAdmin();
    return res.status(200).json(new ApiResponse(200, users, "All users fetched for admin"));
});

const updateUserStatusAdmin = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { isDeleted, isRestricted, restrictionReason } = req.body;
    const user = await UserService.updateUserStatusAdmin(userId, { isDeleted, isRestricted, restrictionReason });
    return res.status(200).json(new ApiResponse(200, user, "User status updated"));
});

const requestCoach = asyncHandler(async (req, res) => {
    const { coachId } = req.body;
    if (!coachId) throw new ApiError(400, "Coach ID is required");

    const user = await UserService.requestCoach(req.user._id, coachId);
    return res.status(200).json(new ApiResponse(200, user, "Successfully linked to coach"));
});

export {
    getProfile,
    updateProfile,
    updateAddress,
    requestCoach,

    getAllUsersAdmin,
    updateUserStatusAdmin
};
