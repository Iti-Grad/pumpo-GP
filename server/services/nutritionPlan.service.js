import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { ApiError } from "../utils/ApiError.js";

class NutritionPlanService {
    static async createPlan(data) {
        return await NutritionPlan.create(data);
    }

    static async getPlans(filter = {}, options = {}) {
        const { page = 1, limit = 10 } = options;
        return await NutritionPlan.paginate(filter, {
            page: Number(page),
            limit: Number(limit),
            sort: { startDate: -1 },
            lean: true
        });
    }

    static async getPlanById(id) {
        const plan = await NutritionPlan.findById(id).lean();
        if (!plan) throw new ApiError(404, "Nutrition plan not found");
        return plan;
    }

    static async updatePlan(id, data) {
        const plan = await NutritionPlan.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!plan) throw new ApiError(404, "Nutrition plan not found");
        return plan;
    }

    static async deletePlan(id) {
        const plan = await NutritionPlan.findByIdAndDelete(id);
        if (!plan) throw new ApiError(404, "Nutrition plan not found");
        return plan;
    }
}

export { NutritionPlanService };
