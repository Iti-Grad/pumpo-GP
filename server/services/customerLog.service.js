import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";

export class CustomerLogService {
    /**
     * @description Fetch unified logs for a specific customer
     */
    static async getCustomerLogs(customerId, { type, page = 1, limit = 10 }) {
        const logs = {};

        if (!type || type === "workout") {
            logs.workouts = await WorkoutLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        if (!type || type === "nutrition") {
            logs.nutrition = await NutritionLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        return logs;
    }

    /**
     * @description Get a high-level summary of a customer's current state
     */
    static async getCustomerSummary(customerId, coachId) {
        const customer = await User.findOne({ _id: customerId, coachId }).select("-password -refreshToken");
        if (!customer) throw new ApiError(404, "Customer not found");

        const [latestWorkout, latestNutrition, latestScore] = await Promise.all([
            WorkoutLog.findOne({ userId: customerId }).sort("-date").lean(),
            NutritionLog.findOne({ userId: customerId }).sort("-date").lean(),
            AdherenceScore.findOne({ userId: customerId }).sort("-weekStartDate").lean()
        ]);

        return {
            profile: customer,
            latestWorkout,
            latestNutrition,
            latestScore,
            pendingTasks: await WorkoutLog.countDocuments({ userId: customerId, status: "pending" })
        };
    }

    /**
     * @description Submit or update adherence score
     */
    static async submitAdherenceScore(coachId, data) {
        const { userId, weekStartDate, workoutAdherence, nutritionAdherence, aiFeedback } = data;

        const score = await AdherenceScore.findOneAndUpdate(
            { userId, coachId, weekStartDate },
            { $set: { workoutAdherence, nutritionAdherence, aiFeedback } },
            { upsert: true, new: true, runValidators: true }
        );

        // Update user's aggregate performance score
        const avgScore = (workoutAdherence + nutritionAdherence) / 2;
        await User.findByIdAndUpdate(userId, { performanceScore: avgScore });

        return score;
    }
}
