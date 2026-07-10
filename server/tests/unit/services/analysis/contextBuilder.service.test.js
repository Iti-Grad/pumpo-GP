import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../../helpers/mockQuery.js";

vi.mock("../../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));
vi.mock("../../../../models/WorkoutPlan.model.js", () => ({
    WorkoutPlan: { findOne: vi.fn() },
}));
vi.mock("../../../../models/NutritionPlan.model.js", () => ({
    NutritionPlan: { findOne: vi.fn() },
}));
vi.mock("../../../../services/aggregations/workout.aggregation.js", () => ({
    generateWorkoutMetrics: vi.fn(async () => null),
}));
vi.mock("../../../../services/aggregations/nutrition.aggregation.js", () => ({
    generateNutritionMetrics: vi.fn(async () => null),
}));
vi.mock("../../../../services/aggregations/biometrics.aggregation.js", () => ({
    generateBodyMetrics: vi.fn(async () => null),
}));
vi.mock("../../../../services/aggregations/checkin.aggregation.js", () => ({
    generateCheckInMetrics: vi.fn(async () => ({ count: 0 })),
}));
vi.mock("../../../../services/aggregations/consistency.aggregation.js", () => ({
    generateLoggingConsistency: vi.fn(async () => ({ daysInPeriod: 30 })),
}));

const { Profile } = await import("../../../../models/Profile.model.js");
const { WorkoutPlan } = await import("../../../../models/WorkoutPlan.model.js");
const { NutritionPlan } = await import("../../../../models/NutritionPlan.model.js");
const { generateWorkoutMetrics } = await import("../../../../services/aggregations/workout.aggregation.js");
const { generateNutritionMetrics } = await import("../../../../services/aggregations/nutrition.aggregation.js");
const { generateBodyMetrics } = await import("../../../../services/aggregations/biometrics.aggregation.js");
const { ContextBuilderService } = await import("../../../../services/analysis/contextBuilder.service.js");

describe("ContextBuilderService.generateMonthlyAnalysisContext", () => {
    beforeEach(() => vi.clearAllMocks());

    it("returns safe defaults when the user has no profile, plans, or logs", async () => {
        Profile.findOne.mockReturnValue(mockQuery(null));
        WorkoutPlan.findOne.mockReturnValue(mockQuery(null));
        NutritionPlan.findOne.mockReturnValue(mockQuery(null));

        const context = await ContextBuilderService.generateMonthlyAnalysisContext("u1", "2026-06-01", "2026-07-01");

        expect(context.userProfile).toEqual({ fullName: "Athlete", age: null, gender: null });
        expect(context.workoutMetrics).toMatchObject({ plannedSessions: 16, completedSessions: 0, loggedDays: [] });
        expect(context.nutritionMetrics).toMatchObject({ targetCalories: 2500, targetProtein: 180, avgDailyCalories: 0 });
        expect(context.bodyMetrics).toMatchObject({ fitnessGoal: "General Fitness", weightDeltaKg: 0 });
        expect(context.currentWorkoutPlan).toBeNull();
        expect(context.currentNutritionPlan).toBeNull();
    });

    it("derives planned sessions from the active workout plan duration and maps plan targets", async () => {
        Profile.findOne.mockReturnValue(mockQuery({ fullName: "Jane", age: 28, gender: "female", fitnessGoal: "Cut" }));
        WorkoutPlan.findOne.mockReturnValue(mockQuery({
            title: "PPL",
            startDate: "2026-06-01",
            endDate: "2026-06-15",   // 14 days → 2 weeks → 8 planned sessions
            exercises: [{ exerciseName: "Squat", sets: 3, reps: 5, targetWeight: 100 }],
        }));
        NutritionPlan.findOne.mockReturnValue(mockQuery({
            title: "Cut Plan", targetCalories: 2000, targetProtein: 160, targetCarbs: 200, targetFats: 60, targetWater: 3,
        }));
        generateWorkoutMetrics.mockResolvedValue({
            completedSessions: 6, totalVolumeKg: 9000, averageVolumePerSession: 1500, sessionDates: ["2026-06-02"],
        });
        generateNutritionMetrics.mockResolvedValue({
            avgDailyCalories: 1900, avgDailyProtein: 150, avgDailyCarbs: 190, avgDailyFat: 55,
        });
        generateBodyMetrics.mockResolvedValue({ startingWeight: 80, endingWeight: 78.5 });

        const context = await ContextBuilderService.generateMonthlyAnalysisContext("u1", "2026-06-01", "2026-07-01");

        expect(context.workoutMetrics).toEqual({
            plannedSessions: 8,
            completedSessions: 6,
            totalVolumeKg: 9000,
            averageVolumePerSession: 1500,
            loggedDays: ["2026-06-02"],
        });
        expect(context.nutritionMetrics).toMatchObject({
            avgDailyCalories: 1900, targetCalories: 2000, targetFat: 60,
        });
        expect(context.bodyMetrics).toEqual({
            fitnessGoal: "Cut", startingWeightKg: 80, endingWeightKg: 78.5, weightDeltaKg: -1.5,
        });
        expect(context.currentWorkoutPlan).toMatchObject({
            title: "PPL",
            exercises: [{ exerciseName: "Squat", sets: 3, reps: 5, targetWeight: 100 }],
        });
        expect(context.currentNutritionPlan).toMatchObject({ title: "Cut Plan", targetWater: 3 });
        expect(context.userProfile).toEqual({ fullName: "Jane", age: 28, gender: "female" });
    });

    it("queries only active plans for the customer", async () => {
        Profile.findOne.mockReturnValue(mockQuery(null));
        WorkoutPlan.findOne.mockReturnValue(mockQuery(null));
        NutritionPlan.findOne.mockReturnValue(mockQuery(null));

        await ContextBuilderService.generateMonthlyAnalysisContext("u1", "2026-06-01", "2026-07-01");

        expect(WorkoutPlan.findOne).toHaveBeenCalledWith({ customerId: "u1", status: "active" });
        expect(NutritionPlan.findOne).toHaveBeenCalledWith({ customerId: "u1", status: "active" });
    });
});
