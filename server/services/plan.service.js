import { Plan } from "../models/Plan.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { ApiError } from "../utils/ApiError.js";

class PlanService {
    static async createPlan(data) {
        // Automatically set isActive to false if status is completed or cancelled
        if (data.status === "completed" || data.status === "cancelled") {
            data.isActive = false;
        }

        // Validate that workout plan exists and belongs to the customer
        const workoutPlan = await WorkoutPlan.findById(data.workoutPlanId);
        if (!workoutPlan) throw new ApiError(404, "Workout plan not found");
        if (workoutPlan.customerId.toString() !== data.customerId.toString()) {
            throw new ApiError(400, "Workout plan does not belong to this customer");
        }

        // Validate that nutrition plan exists and belongs to the customer
        const nutritionPlan = await NutritionPlan.findById(data.nutritionPlanId);
        if (!nutritionPlan) throw new ApiError(404, "Nutrition plan not found");
        if (nutritionPlan.customerId.toString() !== data.customerId.toString()) {
            throw new ApiError(400, "Nutrition plan does not belong to this customer");
        }

        // Enforce uniqueness for active plans manually before save to give friendly error
        if (data.isActive) {
            const existingActive = await Plan.findOne({ customerId: data.customerId, isActive: true });
            if (existingActive) {
                throw new ApiError(400, "Customer already has an active plan. Deactivate or complete it first.");
            }
        }
        const plan = new Plan(data);
        await plan.save();
        return plan;
    }

    static async getPlans(filter, options = {}) {
        const { page = 1, limit = 10 } = options;
        return await Plan.paginate(filter, {
            page,
            limit,
            sort: { createdAt: -1 },
            populate: [
                { path: "workoutPlanId", select: "title" },
                { path: "nutritionPlanId", select: "title" }
            ]
        });
    }

    static async getPlanById(id) {
        const plan = await Plan.findById(id).populate("workoutPlanId nutritionPlanId");
        if (!plan) throw new ApiError(404, "Plan not found");
        return plan;
    }

    static async updatePlan(id, updateData) {
        const planToUpdate = await Plan.findById(id);
        if (!planToUpdate) throw new ApiError(404, "Plan not found");

        // Automatically set isActive to false if status is completed or cancelled
        if (updateData.status === "completed" || updateData.status === "cancelled") {
            updateData.isActive = false;
        }

        // Validate that workout plan and nutrition plan belong to the correct customer if they are changing
        const targetCustomerId = updateData.customerId || planToUpdate.customerId;
        const targetWorkoutPlanId = updateData.workoutPlanId || planToUpdate.workoutPlanId;
        const targetNutritionPlanId = updateData.nutritionPlanId || planToUpdate.nutritionPlanId;

        if (updateData.workoutPlanId || updateData.customerId) {
            const workoutPlan = await WorkoutPlan.findById(targetWorkoutPlanId);
            if (!workoutPlan) throw new ApiError(404, "Workout plan not found");
            if (workoutPlan.customerId.toString() !== targetCustomerId.toString()) {
                throw new ApiError(400, "Workout plan does not belong to this customer");
            }
        }

        if (updateData.nutritionPlanId || updateData.customerId) {
            const nutritionPlan = await NutritionPlan.findById(targetNutritionPlanId);
            if (!nutritionPlan) throw new ApiError(404, "Nutrition plan not found");
            if (nutritionPlan.customerId.toString() !== targetCustomerId.toString()) {
                throw new ApiError(400, "Nutrition plan does not belong to this customer");
            }
        }

        if (updateData.isActive) {
            const existingActive = await Plan.findOne({ customerId: targetCustomerId, isActive: true, _id: { $ne: id } });
            if (existingActive) {
                throw new ApiError(400, "Customer already has another active plan.");
            }
        }

        const updatedPlan = await Plan.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
        if (!updatedPlan) throw new ApiError(404, "Plan not found");
        return updatedPlan;
    }

    static async deletePlan(id) {
        const deletedPlan = await Plan.findByIdAndDelete(id);
        if (!deletedPlan) throw new ApiError(404, "Plan not found");
        return deletedPlan;
    }
}

export { PlanService };
