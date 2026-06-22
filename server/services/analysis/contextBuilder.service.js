import { Profile } from "../../models/Profile.model.js";
import { WorkoutPlan } from "../../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../../models/NutritionPlan.model.js";
import { generateWorkoutMetrics } from "../aggregations/workout.aggregation.js";
import { generateNutritionMetrics } from "../aggregations/nutrition.aggregation.js";
import { generateBodyMetrics } from "../aggregations/biometrics.aggregation.js";
import { generateCheckInMetrics } from "../aggregations/checkin.aggregation.js";
import { generateLoggingConsistency } from "../aggregations/consistency.aggregation.js";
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

        const fitnessGoal = profile?.fitnessGoal || null;

        // 2. Fetch parallel database aggregation metrics
        const [workoutAgg, nutritionAgg, bodyAgg, checkInMetrics, loggingConsistency] = await Promise.all([
            generateWorkoutMetrics(userId, start, end),
            generateNutritionMetrics(userId, start, end),
            generateBodyMetrics(userId, start, end),
            generateCheckInMetrics(userId, start, end),
            generateLoggingConsistency(userId, start, end)
        ]);

        // 3. Map final Workout Metrics with planned vs completed details
        const plannedSessions = {
            value: activeWorkoutPlan?.plannedSessions ?? null,
            source: activeWorkoutPlan ? "plan" : "missing"
        };

        const workoutMetrics = {
            plannedSessions,
            completedSessions: workoutAgg?.completedSessions ?? null,
            totalVolumeKg: workoutAgg?.totalVolumeKg ?? null,
            averageVolumePerSession: workoutAgg?.averageVolumePerSession ?? null,
            loggedDays: workoutAgg?.sessionDates || []
        };

        // 4. Map final Nutrition Metrics with target vs actual values
        const nutritionMetrics = {
            avgDailyCalories: nutritionAgg?.avgDailyCalories ?? null,
            targetCalories: {
                value: activeNutritionPlan?.targetCalories ?? null,
                source: activeNutritionPlan ? "plan" : "missing"
            },
            avgDailyProtein: nutritionAgg?.avgDailyProtein ?? null,
            targetProtein: activeNutritionPlan?.targetProtein ?? null,
            avgDailyCarbs: nutritionAgg?.avgDailyCarbs ?? null,
            targetCarbs: activeNutritionPlan?.targetCarbs ?? null,
            avgDailyFat: nutritionAgg?.avgDailyFat ?? null,
            targetFat: activeNutritionPlan?.targetFats ?? null
        };

        // 5. Map final Body Metrics with goal-aware delta
        const startW = bodyAgg?.startingWeight ?? null;
        const endW = bodyAgg?.endingWeight ?? null;
        const hasWeightLogs = startW !== null && endW !== null;
        
        const weightDeltaKg = {
            value: hasWeightLogs ? Number((endW - startW).toFixed(2)) : null,
            source: hasWeightLogs ? "logs" : "missing"
        };

        const bodyMetrics = {
            fitnessGoal,
            startingWeightKg: startW,
            endingWeightKg: endW,
            weightDeltaKg
        };

        const context = {
            userProfile: {
                fullName: profile?.fullName || null,
                age: profile?.age || null,
                gender: profile?.gender || null
            },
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

        // Validate BEFORE AI
        const validation = ContextValidatorService.validate(context);

        if (!validation.isValid) {
            throw new Error(
                `AI Context Validation Failed: ${validation.errors.join(", ")}`
            );
        }

        return context;
    }
}

export { ContextBuilderService };
