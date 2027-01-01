import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ClientService } from "../services/client.service.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { Plan } from "../models/Plan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { User } from "../models/User.model.js";
import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";

/*
 * The access rules:
 * - A client reaches only their own records, in every state.
 * - A client may add or change training records only while active (requireActiveSubscription).
 * - The coach reaches the records of every client, in every state.
 * - New plans and AI need an active client (ClientService.assertActiveClient).
 */

// Which field of each record holds the person it belongs to
const OWNED_MODELS = {
    WorkoutLog: [WorkoutLog, "userId"],
    NutritionLog: [NutritionLog, "userId"],
    WorkoutPlan: [WorkoutPlan, "customerId"],
    NutritionPlan: [NutritionPlan, "customerId"],
    Plan: [Plan, "customerId"],
    ProgressPhoto: [ProgressPhoto, "userId"],
    CheckIn: [CheckIn, "userId"],
    User: [User, "_id"],
    Post: [Post, "userId"],
    Comment: [Comment, "userId"],
};

/**
 * @description Refuses changes from a client who is waiting or expired. Put it on every
 * route where a client adds, edits or deletes training records.
 */
export const requireActiveSubscription = asyncHandler(async (req, res, next) => {
    if (req.user.role !== "Customer") return next();
    const { state } = await ClientService.getSubscription(req.user._id);
    if (state === "active") return next();
    throw new ApiError(
        403,
        state === "expired"
            ? "Your subscription has ended. Renew it to add or change anything."
            : "Your coach has not activated your subscription yet.",
        [{ code: "SUBSCRIPTION_REQUIRED", state }]
    );
});

/**
 * @description The record named in the request must belong to the client, or to one of the coach's clients
 */
export const checkOwnership = (modelName) => asyncHandler(async (req, res, next) => {
    let resourceId = req.params.id || req.query.id;
    if (!resourceId && modelName === "User" && req.body?.userId) {
        resourceId = req.body.userId;
    }
    if (!resourceId) return next(); // Let the controller handle missing IDs

    const [Model, ownerField] = OWNED_MODELS[modelName];
    const resource = await Model.findById(resourceId).select(ownerField).lean();
    if (!resource) throw new ApiError(404, `${modelName} not found`);

    await verifyCoachOrClientAccess(req, resource[ownerField]);
    next();
});

/**
 * @description Throws unless the logged-in user may see this person's records
 * @param {Object} req - Express request (must have req.user)
 * @param {string|ObjectId} targetUserId - The person whose records are requested
 */
export const verifyCoachOrClientAccess = async (req, targetUserId) => {
    const user = req.user;
    if (!user) throw new ApiError(401, "Authentication required");
    if (user.role === "Admin") return;
    if (targetUserId?.toString() === user._id.toString()) return;
    if (user.role === "Coach" && await ClientService.isClient(targetUserId)) return;
    throw new ApiError(403, "You do not have access to this data");
};

/**
 * @description For coach-only routes about one client
 * @param {string} paramName - The route parameter that holds the client's ID
 * @param {Object} [options]
 * @param {boolean} [options.active] - Also require a current subscription
 */
export const checkCoachCustomerAccess = (paramName = "customerId", { active = false } = {}) =>
    asyncHandler(async (req, res, next) => {
        if (!["Coach", "Admin"].includes(req.user.role)) {
            throw new ApiError(403, "Only the coach can do this");
        }
        const clientId = req.params[paramName];
        await (active ? ClientService.assertActiveClient(clientId) : ClientService.assertClient(clientId));
        next();
    });

/**
 * @description For approving or rejecting an AI plan suggestion
 */
export const checkCoachAdjustmentAccess = (paramName = "adjustmentId", { active = false } = {}) =>
    asyncHandler(async (req, res, next) => {
        if (!["Coach", "Admin"].includes(req.user.role)) {
            throw new ApiError(403, "Only the coach can do this");
        }
        const proposal = await PlanAdjustment.findById(req.params[paramName]).select("userId").lean();
        if (!proposal) throw new ApiError(404, "Plan adjustment proposal not found");
        if (active) await ClientService.assertActiveClient(proposal.userId);
        next();
    });
