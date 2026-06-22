import { generateWorkoutMetrics } from "../aggregations/workout.aggregation.js";
import { generateNutritionMetrics } from "../aggregations/nutrition.aggregation.js";
import { generateBodyMetrics } from "../aggregations/biometrics.aggregation.js";
import { generateCheckInMetrics } from "../aggregations/checkin.aggregation.js";
import { generateLoggingConsistency } from "../aggregations/consistency.aggregation.js";

class AnalyticsService {
    /**
     * @description Fetch user training metrics
     */
    static async getWorkoutAnalytics(userId, startDate, endDate) {
        return await generateWorkoutMetrics(userId, startDate, endDate);
    }

    /**
     * @description Fetch user nutrition metrics
     */
    static async getNutritionAnalytics(userId, startDate, endDate) {
        return await generateNutritionMetrics(userId, startDate, endDate);
    }
}

export { AnalyticsService };
