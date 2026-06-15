import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";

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
    if (modelName === "Post") resource = await Post.findById(resourceId);
    if (modelName === "Comment") resource = await Comment.findById(resourceId);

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

    // 3. COACH
    if (user.role === "Coach") {
        // User model: coachId lives in Profile, not User — look it up by resource._id
        if (modelName === "User") {
            const targetProfile = await Profile.findOne({ userId: resource._id });
            if (targetProfile?.coachId?.toString() === user._id.toString()) {
                return next();
            }
            throw new ApiError(403, "This customer is not assigned to you");
        }

        // All resource models (logs, posts, comments): direct ownership takes priority
        if (resource.userId?.toString() === user._id.toString()) {
            return next();
        }

<<<<<<< HEAD
        // Logs only: coachId may also be stored directly on the log document
        if (modelName === "WorkoutLog" || modelName === "NutritionLog") {
            if (resource.coachId?.toString() === user._id.toString()) {
                return next();
            }
            const ownerProfile = await Profile.findOne({ userId: resource.userId });
            if (ownerProfile?.coachId?.toString() === user._id.toString()) {
                return next();
            }
=======
        // Option B: Fallback - check if the owner's profile assigns this coach
        const ownerProfile = await Profile.findOne({ userId: ownerUserId });
        if (ownerProfile?.coachId?.toString() === user._id.toString()) {
            return next();
>>>>>>> 8d27fcc545ca9c93d266f8619140ccc958bf5ff2
        }

        throw new ApiError(403, "This customer is not assigned to you");
    }

    throw new ApiError(403, "Unauthorized access to this resource");
});
