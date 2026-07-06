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
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";
import { Plan } from "../models/Plan.model.js";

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
    if (modelName === "Plan") resource = await Plan.findById(resourceId);

    if (!resource) {
        throw new ApiError(404, `${modelName} not found`);
    }

    // 1. ADMIN: Full Access
    if (user.role === "Admin") return next();

    // Determine the owner user ID of the resource
    let ownerUserId;
    if (modelName === "User") {
        ownerUserId = resource._id;
    } else if (modelName === "WorkoutPlan" || modelName === "NutritionPlan" || modelName === "Plan") {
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

        // Direct ownership: if the coach owns the resource directly (e.g., their own post, comment, or plan they created)
        const isDirectOwner = resource.userId?.toString() === user._id.toString() || 
            (["Plan", "NutritionPlan", "WorkoutPlan"].includes(modelName) && resource.coachId?.toString() === user._id.toString());
        
        if (isDirectOwner) {
            // If the resource is associated with a customer, we must still respect subscription rules.
            if (ownerUserId.toString() !== user._id.toString()) {
                if (req.method === "GET") {
                    return next();
                }
                // Write operations on a client's resource: require active subscription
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
            // If it's the coach's own personal resource (like their own post/comment), grant full access
            return next();
        }

        // If the coach is not the direct owner (e.g., viewing a client's workout log or check-in):
        // Read operations (GET): allow if there is ANY subscription history (active or historical)
        if (req.method === "GET") {
            const hasSubHistory = await Subscription.findOne({
                customerId: ownerUserId,
                coachId: user._id
            });
            if (hasSubHistory) {
                return next();
            }
            throw new ApiError(403, "You do not have a coaching subscription history with this customer");
        }

        // Write operations (POST, PUT, PATCH, DELETE) for resources not directly owned by coach:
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

/**
 * @description Reusable async authorization helper for analytics endpoints.
 * - Admin: unrestricted.
 * - Customer: only their own data.
 * - Coach: only customers with an active subscription (NOT the coach's own account).
 * @param {Object} req - Express request object (must have req.user).
 * @param {string|ObjectId} targetUserId - The user ID being requested.
 * @throws {ApiError} 403 if access is denied.
 */
export const verifyCoachOrClientAccess = async (req, targetUserId) => {
    const user = req.user;
    if (!user) throw new ApiError(401, "Authentication required");

    const targetId = targetUserId.toString();

    // Admin: unrestricted
    if (user.role === "Admin") return;

    // Customer: only their own analytics
    if (user.role === "Customer") {
        if (targetId !== user._id.toString()) {
            throw new ApiError(403, "You do not have access to another customer's data");
        }
        return;
    }

    // Coach: must have subscription history with the target customer.
    // Coaches cannot query their own user account via this helper.
    if (user.role === "Coach") {
        const hasSubHistory = await Subscription.findOne({
            customerId: targetId,
            coachId: user._id
        });
        if (!hasSubHistory) {
            throw new ApiError(403, "You do not have a coaching subscription history with this customer");
        }
        return;
    }

    throw new ApiError(403, "Unauthorized access");
};

/**
 * @description Middleware for AI generation endpoints (Analysis, Recommendations, Plan Adjustment).
 * - Blocks Customers from triggering generation pipelines.
 * - Admin: unrestricted.
 * - Coach: must have an active Subscription with the target Customer.
 * @param {string} paramName - The request param name that holds the customer's ObjectId (e.g. "customerId").
 */
export const checkCoachCustomerAccess = (paramName = "customerId") =>
    asyncHandler(async (req, res, next) => {
        const user = req.user;
        const targetCustomerId = req.params[paramName] || req.query[paramName];

        if (!targetCustomerId) throw new ApiError(400, `Missing parameter: ${paramName}`);

        // Admin: unrestricted
        if (user.role === "Admin") return next();

        // Customers: explicitly denied from generation endpoints
        if (user.role === "Customer") {
            throw new ApiError(403, "Customers are not permitted to trigger AI analysis or plan generation");
        }

        // Coach: verify active subscription with the target customer
        if (user.role === "Coach") {
            const activeSub = await Subscription.findOne({
                customerId: targetCustomerId,
                coachId: user._id,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (!activeSub) {
                throw new ApiError(403, "You do not have an active coaching subscription with this customer");
            }
            return next();
        }

        throw new ApiError(403, "Unauthorized access");
    });

/**
 * @description Middleware for Plan Adjustment approval/rejection.
 * Resolves ownership chain: PlanAdjustment → Customer → Active Subscription → Authenticated Coach.
 * - Admin: unrestricted.
 * - Coach: must own the customer's active plan (verified via Subscription).
 * - Customers: explicitly denied.
 * @param {string} paramName - The request param name that holds the PlanAdjustment ObjectId.
 */
export const checkCoachAdjustmentAccess = (paramName = "adjustmentId") =>
    asyncHandler(async (req, res, next) => {
        const user = req.user;
        const adjustmentId = req.params[paramName];

        if (!adjustmentId) throw new ApiError(400, `Missing path parameter: ${paramName}`);

        // Admin: unrestricted
        if (user.role === "Admin") return next();

        // Customers: explicitly denied
        if (user.role === "Customer") {
            throw new ApiError(403, "Customers are not permitted to approve or reject plan adjustments");
        }

        // Coach: resolve ownership chain
        if (user.role === "Coach") {
            // Step 1: Load the PlanAdjustment
            const proposal = await PlanAdjustment.findById(adjustmentId);
            if (!proposal) throw new ApiError(404, "Plan adjustment proposal not found");

            // Step 2: The PlanAdjustment.userId holds the customer's ID
            const customerId = proposal.userId;

            // Step 3: Verify the coach has an active subscription with that customer
            const activeSub = await Subscription.findOne({
                customerId,
                coachId: user._id,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (!activeSub) {
                throw new ApiError(403, "You do not have an active coaching subscription with this customer");
            }
            return next();
        }

        throw new ApiError(403, "Unauthorized access");
    });

/**
 * @description Middleware for Plan Adjustment listing.
 * - Admin: unrestricted.
 * - Customer: allowed only for their own userId.
 * - Coach: allowed for a target customer if they have subscription history.
 */
export const checkAdjustmentsListAccess = asyncHandler(async (req, res, next) => {
    const user = req.user;
    const { userId } = req.query;

    if (user.role === "Admin") return next();

    if (user.role === "Customer") {
        req.query.userId = user._id.toString();
        return next();
    }

    if (user.role === "Coach") {
        if (userId) {
            await verifyCoachOrClientAccess(req, userId);
        } else {
            const subscriptions = await Subscription.find({ coachId: user._id });
            const customerIds = subscriptions.map((s) => s.customerId.toString());
            req.query.userIds = customerIds;
        }
        return next();
    }

    throw new ApiError(403, "Unauthorized access to plan adjustments");
});
