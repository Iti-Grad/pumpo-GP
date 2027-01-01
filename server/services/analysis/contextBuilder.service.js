import { Profile } from "../../models/Profile.model.js";
import { WorkoutPlan } from "../../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../../models/NutritionPlan.model.js";
import { generateWorkoutMetrics } from "../aggregations/workout.aggregation.js";
import { generateNutritionMetrics } from "../aggregations/nutrition.aggregation.js";
import { generateBodyMetrics } from "../aggregations/biometrics.aggregation.js";
import { generateCheckInMetrics } from "../aggregations/checkin.aggregation.js";
import { generateLoggingConsistency } from "../aggregations/consistency.aggregation.js";
import { ClientProgressService } from "../clientProgress.service.js";
import { dayOf } from "../../utils/days.js";
import { ContextValidatorService } from "./contextValidator.service.js";

class ContextBuilderService {
    /**
     * @description Generates a monthly context object for AI analysis, preserving targets and metrics
     */
    static async generateMonthlyAnalysisContext(userId, startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        // 1. Fetch static profile & active plan configurations
        const [profile, activeWorkoutPlan, activeNutritionPlan] = await Promise.all([
            Profile.findOne({ userId }).lean(),
            WorkoutPlan.findOne({ customerId: userId, status: "active" }).lean(),
            NutritionPlan.findOne({ customerId: userId, status: "active" }).lean()
        ]);

        const fitnessGoal = profile?.fitnessGoal || "General Fitness";

        const from = dayOf(start);
        const lastDay = dayOf(new Date(end - 1));
        const to = lastDay < from ? from : lastDay;
        const { adherence } = await ClientProgressService.getProgress(userId, { from, to });

        // 2. Fetch parallel database aggregation metrics
        const [workoutAgg, nutritionAgg, bodyAgg, checkInMetrics, loggingConsistency] = await Promise.all([
            generateWorkoutMetrics(userId, start, end),
            generateNutritionMetrics(userId, start, end),
            generateBodyMetrics(userId, start, end),
            generateCheckInMetrics(userId, start, end),
            generateLoggingConsistency(userId, start, end)
        ]);

        // 3. Map final Workout Metrics with planned vs completed details
        const workoutMetrics = {
            plannedSessions: adherence.sessions,
            completedSessions: workoutAgg?.completedSessions || 0,
            totalVolumeKg: workoutAgg?.totalVolumeKg || 0,
            averageVolumePerSession: workoutAgg?.averageVolumePerSession || 0,
            loggedDays: workoutAgg?.sessionDates || []
        };

        // 4. Map final Nutrition Metrics with target vs actual values
        const nutritionMetrics = {
            avgDailyCalories: nutritionAgg?.avgDailyCalories || 0,
            targetCalories: activeNutritionPlan?.targetCalories ?? null,
            avgDailyProtein: nutritionAgg?.avgDailyProtein || 0,
            targetProtein: activeNutritionPlan?.targetProtein ?? null,
            avgDailyCarbs: nutritionAgg?.avgDailyCarbs || 0,
            targetCarbs: activeNutritionPlan?.targetCarbs ?? null,
            avgDailyFat: nutritionAgg?.avgDailyFat || 0,
            targetFat: activeNutritionPlan?.targetFats ?? null
        };

        // 5. Map final Body Metrics with goal-aware delta
        const bodyMetrics = {
            fitnessGoal,
            startingWeightKg: bodyAgg?.startingWeight ?? null,
            endingWeightKg: bodyAgg?.endingWeight ?? null,
            weightDeltaKg: bodyAgg?.startingWeight && bodyAgg?.endingWeight ? Number((bodyAgg.endingWeight - bodyAgg.startingWeight).toFixed(2)) : null
        };

        return {
            // No name, email or id: the AI does not need to know who the client is
            userProfile: {
                age: profile?.age || null,
                gender: profile?.gender || null
            },
            adherence,
            bodyMetrics,
            workoutMetrics,
            nutritionMetrics,
            checkInMetrics,
            loggingConsistency,
            currentWorkoutPlan: activeWorkoutPlan ? {
                title: activeWorkoutPlan.title,
                startDate: activeWorkoutPlan.startDate,
                endDate: activeWorkoutPlan.endDate,
                exercises: activeWorkoutPlan.exercises.map(e => ({
                    exerciseName: e.exerciseName,
                    sets: e.sets,
                    reps: e.reps,
                    targetWeight: e.targetWeight
                }))
            } : null,
            currentNutritionPlan: activeNutritionPlan ? {
                title: activeNutritionPlan.title,
                targetCalories: activeNutritionPlan.targetCalories,
                targetProtein: activeNutritionPlan.targetProtein,
                targetCarbs: activeNutritionPlan.targetCarbs,
                targetFats: activeNutritionPlan.targetFats,
                targetWater: activeNutritionPlan.targetWater
            } : null
        };

    }
}

export { ContextBuilderService };
