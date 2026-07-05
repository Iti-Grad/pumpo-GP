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
        // SEC-02: Allowlist permitted fields to prevent mass assignment.
        // customerId and coachId must never be overwritten via a client PATCH request.
        const { title, description, exercises, startDate, endDate, status } = data;
        const allowedData = {};
        if (title !== undefined) allowedData.title = title;
        if (description !== undefined) allowedData.description = description;
        if (startDate !== undefined) allowedData.startDate = startDate;
        if (endDate !== undefined) allowedData.endDate = endDate;
        if (status !== undefined) allowedData.status = status;
        if (Array.isArray(exercises)) {
            allowedData.exercises = exercises.map((ex) => ({
                exerciseName: ex.exerciseName,
                day: ex.day,
                sets: ex.sets,
                reps: ex.reps,
                targetWeight: ex.targetWeight,
                notes: ex.notes,
            }));
        }

        const plan = await WorkoutPlan.findByIdAndUpdate(
            id,
            { $set: allowedData },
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
