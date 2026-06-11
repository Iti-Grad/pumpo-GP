import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";

/**
 * @description Dynamic Ownership Middleware (ABAC)
 * Supports multiple models and role-based cross-checks
 */
export const checkOwnership = (modelName) => asyncHandler(async (req, res, next) => {
    const resourceId = req.params.id || req.query.id;
    const user = req.user;

    if (!resourceId) return next(); // Let the controller handle missing IDs

    let resource;
    if (modelName === "WorkoutLog") resource = await WorkoutLog.findById(resourceId);
    if (modelName === "NutritionLog") resource = await NutritionLog.findById(resourceId);
    if (modelName === "User") resource = await User.findById(resourceId);

    if (!resource) {
        throw new ApiError(404, `${modelName} not found`);
    }

    // 1. ADMIN: Full Access
    if (user.role === "Admin") return next();

    // Determine the owner user ID of the resource
    const ownerUserId = modelName === "User" ? resource._id : resource.userId;

    if (!ownerUserId) {
        throw new ApiError(403, "Resource ownership could not be determined");
    }

    // 2. CUSTOMER: Must be the owner
    if (user.role === "Customer") {
        if (ownerUserId.toString() !== user._id.toString()) {
            throw new ApiError(403, "You do not own this resource");
        }
        return next();
    }

    // 3. COACH: Must be the assigned coach of the owner
    if (user.role === "Coach") {
        // Option A: If coachId is stored directly on the resource
        if (resource.coachId && resource.coachId.toString() === user._id.toString()) {
            return next();
        }

        // Option B: Fallback - check if the owner's profile assigns this coach
        const ownerProfile = await Profile.findOne({ userId: ownerUserId });
        if (ownerProfile?.coachId?.toString() === user._id.toString()) {
            return next();
        }

        throw new ApiError(403, "This customer is not assigned to you");
    }

    throw new ApiError(403, "Unauthorized access to this resource");
});
