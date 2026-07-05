import { Plan } from "../models/Plan.model.js";
import { ApiError } from "../utils/ApiError.js";

class PlanService {
    static async createPlan(data) {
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
        if (updateData.isActive) {
            const planToUpdate = await Plan.findById(id);
            if (!planToUpdate) throw new ApiError(404, "Plan not found");
            
            const existingActive = await Plan.findOne({ customerId: planToUpdate.customerId, isActive: true, _id: { $ne: id } });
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
