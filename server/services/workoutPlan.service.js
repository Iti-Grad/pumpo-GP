import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { ApiError } from "../utils/ApiError.js";

class WorkoutPlanService {
    static async createPlan(data) {
        return await WorkoutPlan.create(data);
    }

    static async getPlans(filter = {}, options = {}) {
        const { page = 1, limit = 10 } = options;
        return await WorkoutPlan.paginate(filter, {
            page: Number(page),
            limit: Number(limit),
            sort: { startDate: -1 },
            lean: true
        });
    }

    static async getPlanById(id) {
        const plan = await WorkoutPlan.findById(id).lean();
        if (!plan) throw new ApiError(404, "Workout plan not found");
        return plan;
    }

    static async updatePlan(id, data) {
        const plan = await WorkoutPlan.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!plan) throw new ApiError(404, "Workout plan not found");
        return plan;
    }

    static async deletePlan(id) {
        const plan = await WorkoutPlan.findByIdAndDelete(id);
        if (!plan) throw new ApiError(404, "Workout plan not found");
        return plan;
    }
}

export { WorkoutPlanService };
