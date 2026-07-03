import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { Subscription } from "../models/Subscription.model.js";

/**
 * @description Dynamic Ownership Middleware (ABAC)
 * Supports multiple models and role-based cross-checks
 */
export const checkOwnership = (modelName) => asyncHandler(async (req, res, next) => {
    let resourceId = req.params.id || req.query.id;
    if (!resourceId && modelName === "User" && req.body?.userId) {
        resourceId = req.body.userId;
    }
    const user = req.user;

    if (!resourceId) return next(); // Let the controller handle missing IDs

    let resource;
    if (modelName === "WorkoutLog") resource = await WorkoutLog.findById(resourceId);
    if (modelName === "NutritionLog") resource = await NutritionLog.findById(resourceId);
    if (modelName === "WorkoutPlan") resource = await WorkoutPlan.findById(resourceId);
    if (modelName === "NutritionPlan") resource = await NutritionPlan.findById(resourceId);
    if (modelName === "ProgressPhoto") resource = await ProgressPhoto.findById(resourceId);
    if (modelName === "CheckIn") resource = await CheckIn.findById(resourceId);
    if (modelName === "User") resource = await User.findById(resourceId);
    if (modelName === "Post") resource = await Post.findById(resourceId);
    if (modelName === "Comment") resource = await Comment.findById(resourceId);

    if (!resource) {
        throw new ApiError(404, `${modelName} not found`);
    }

    // 1. ADMIN: Full Access
    if (user.role === "Admin") return next();

    // Determine the owner user ID of the resource
    let ownerUserId;
    if (modelName === "User") {
        ownerUserId = resource._id;
    } else if (modelName === "WorkoutPlan" || modelName === "NutritionPlan") {
        ownerUserId = resource.customerId;
    } else if (modelName === "ProgressPhoto" || modelName === "CheckIn") {
        ownerUserId = resource.userId;
    } else {
        ownerUserId = resource.userId;
    }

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
        // User model: check if there is an active subscription with this coach
        if (modelName === "User") {
            const activeSub = await Subscription.findOne({
                customerId: resource._id,
                coachId: user._id,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (activeSub) {
                return next();
            }
            throw new ApiError(403, "You do not have an active coaching subscription with this customer");
        }

        // All resource models (logs, posts, comments): direct ownership takes priority
        if (resource.userId?.toString() === user._id.toString()) {
            return next();
        }

        // Check if there is an active subscription with this coach for the owner of the resource
        const activeSub = await Subscription.findOne({
            customerId: ownerUserId,
            coachId: user._id,
            status: "active",
            endDate: { $gte: new Date() }
        });
        if (activeSub) {
            return next();
        }

        throw new ApiError(403, "You do not have an active coaching subscription with this customer");
    }

    throw new ApiError(403, "Unauthorized access to this resource");
});
