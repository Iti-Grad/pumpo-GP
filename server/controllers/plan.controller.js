import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { NotificationService } from "../services/notification.service.js";
import { NutritionPlanService, WorkoutPlanService } from "../services/plan.service.js";

/** The same handlers for both kinds of plan: /workout/plans and /nutrition/plans */
const createPlanHandlers = (service, { planType, assignedType }) => {
    const isCoach = (req) => req.user.role !== "Customer";
    const notify = (req, plan, type, title, message) => NotificationService
        .sendNotification(plan.customerId, req.user._id, type, title, message, { planId: plan._id, planType })
        .catch((err) => console.error(`${type} notification failed:`, err.message));

    return {
        getPlans: asyncHandler(async (req, res) => {
            const { userId, ...options } = req.query;
            const plans = await service.getPlans({
                ...options,
                customerId: isCoach(req) ? userId : req.user._id,
                withDrafts: isCoach(req)
            });
            return res.status(200).json(new ApiResponse(200, plans, "Plans retrieved successfully"));
        }),

        getPlanById: asyncHandler(async (req, res) => {
            const plan = await service.getPlan(req.params.id, { withDrafts: isCoach(req) });
            return res.status(200).json(new ApiResponse(200, plan, "Success"));
        }),

        saveDraft: asyncHandler(async (req, res) => {
            const { customerId, ...content } = req.body;
            const plan = await service.saveDraft(customerId, content);
            return res.status(200).json(new ApiResponse(200, plan, "Draft saved"));
        }),

        publishPlan: asyncHandler(async (req, res) => {
            const { plan, isNew } = await service.publish(req.params.id, req.body);
            if (isNew) await notify(req, plan, assignedType, `New ${planType} plan`, `Your coach published "${plan.title}".`);
            return res.status(200).json(new ApiResponse(200, plan, "Plan published"));
        }),

        withdrawPlan: asyncHandler(async (req, res) => {
            const plan = await service.withdraw(req.params.id);
            await notify(req, plan, "PLAN_DELETED", `${service.label} plan ended`, `Your coach ended "${plan.title}". You still see it in your previous plans.`);
            return res.status(200).json(new ApiResponse(200, plan, "Plan withdrawn"));
        }),

        deleteDraft: asyncHandler(async (req, res) => {
            await service.deleteDraft(req.params.id);
            return res.status(200).json(new ApiResponse(200, {}, "Draft deleted"));
        })
    };
};

export const workoutPlans = createPlanHandlers(WorkoutPlanService, { planType: "workout", assignedType: "WORKOUT_PLAN_ASSIGNED" });
export const nutritionPlans = createPlanHandlers(NutritionPlanService, { planType: "nutrition", assignedType: "NUTRITION_PLAN_ASSIGNED" });
