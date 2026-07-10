import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../../models/CheckIn.model.js", () => ({
    CheckIn: { aggregate: vi.fn() },
}));
vi.mock("../../../../models/WorkoutLog.model.js", () => ({
    WorkoutLog: { aggregate: vi.fn() },
}));
vi.mock("../../../../models/NutritionLog.model.js", () => ({
    NutritionLog: { aggregate: vi.fn() },
}));

const { CheckIn } = await import("../../../../models/CheckIn.model.js");
const { WorkoutLog } = await import("../../../../models/WorkoutLog.model.js");
const { NutritionLog } = await import("../../../../models/NutritionLog.model.js");
const { generateBodyMetrics } = await import("../../../../services/aggregations/biometrics.aggregation.js");
const { generateCheckInMetrics } = await import("../../../../services/aggregations/checkin.aggregation.js");
const { generateLoggingConsistency } = await import("../../../../services/aggregations/consistency.aggregation.js");
const { generateNutritionMetrics } = await import("../../../../services/aggregations/nutrition.aggregation.js");
const { generateWorkoutMetrics } = await import("../../../../services/aggregations/workout.aggregation.js");

const USER_ID = "507f1f77bcf86cd799439011";
const START = "2026-06-01";
const END = "2026-07-01";

describe("aggregations", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("generateBodyMetrics", () => {
        it("matches the user's check-ins in the date window", async () => {
            CheckIn.aggregate.mockResolvedValue([]);
            await generateBodyMetrics(USER_ID, START, END);

            const match = CheckIn.aggregate.mock.calls[0][0][0].$match;
            expect(match.userId.toString()).toBe(USER_ID);
            expect(match.weekStartDate).toEqual({ $gte: new Date(START), $lte: new Date(END) });
        });

        it("returns null weights and empty history when no check-ins exist", async () => {
            CheckIn.aggregate.mockResolvedValue([]);
            await expect(generateBodyMetrics(USER_ID, START, END)).resolves.toEqual({
                startingWeight: null,
                endingWeight: null,
                weightHistory: [],
            });
        });

        it("strips _id and returns the aggregation result", async () => {
            CheckIn.aggregate.mockResolvedValue([{
                _id: null, startingWeight: 80, endingWeight: 78, weightHistory: [{ weight: 80 }],
            }]);
            const metrics = await generateBodyMetrics(USER_ID, START, END);
            expect(metrics).toEqual({ startingWeight: 80, endingWeight: 78, weightHistory: [{ weight: 80 }] });
        });
    });

    describe("generateCheckInMetrics", () => {
        it("returns null defaults with no submissions", async () => {
            CheckIn.aggregate.mockResolvedValue([]);
            await expect(generateCheckInMetrics(USER_ID, START, END)).resolves.toEqual({
                totalSubmissions: null,
                averageEnergyLevel: null,
                moodTrends: [],
                checkInNotes: [],
            });
        });

        it("rounds average energy level to one decimal", async () => {
            CheckIn.aggregate.mockResolvedValue([{
                _id: null, totalSubmissions: 3, averageEnergyLevel: 3.4567, moodTrends: ["good"], checkInNotes: [],
            }]);
            const metrics = await generateCheckInMetrics(USER_ID, START, END);
            expect(metrics.averageEnergyLevel).toBe(3.5);
            expect(metrics.totalSubmissions).toBe(3);
        });
    });

    describe("generateLoggingConsistency", () => {
        it("computes days in the period and unique logged days per type", async () => {
            WorkoutLog.aggregate.mockResolvedValue([{ uniqueDays: 12 }]);
            NutritionLog.aggregate.mockResolvedValue([{ uniqueDays: 25 }]);

            const result = await generateLoggingConsistency(USER_ID, START, END);

            expect(result).toEqual({ daysInPeriod: 30, nutritionLoggedDays: 25, workoutLoggedDays: 12 });
        });

        it("returns null logged days when nothing was logged and clamps period to 1 day minimum", async () => {
            WorkoutLog.aggregate.mockResolvedValue([]);
            NutritionLog.aggregate.mockResolvedValue([]);

            const result = await generateLoggingConsistency(USER_ID, "2026-06-01", "2026-06-01");
            expect(result).toEqual({ daysInPeriod: 1, nutritionLoggedDays: null, workoutLoggedDays: null });
        });
    });

    describe("generateNutritionMetrics", () => {
        it("returns null averages with no logs", async () => {
            NutritionLog.aggregate.mockResolvedValue([]);
            await expect(generateNutritionMetrics(USER_ID, START, END)).resolves.toEqual({
                avgDailyCalories: null,
                avgDailyProtein: null,
                avgDailyCarbs: null,
                avgDailyFat: null,
            });
        });

        it("rounds each macro average to one decimal", async () => {
            NutritionLog.aggregate.mockResolvedValue([{
                _id: null,
                avgDailyCalories: 2104.44,
                avgDailyProtein: 150.55,
                avgDailyCarbs: 210.04,
                avgDailyFat: 66.66,
            }]);
            const metrics = await generateNutritionMetrics(USER_ID, START, END);
            expect(metrics).toEqual({
                avgDailyCalories: 2104.4,
                avgDailyProtein: 150.6,
                avgDailyCarbs: 210,
                avgDailyFat: 66.7,
            });
        });
    });

    describe("generateWorkoutMetrics", () => {
        it("returns null stats and empty dates with no logs", async () => {
            WorkoutLog.aggregate.mockResolvedValue([]);
            await expect(generateWorkoutMetrics(USER_ID, START, END)).resolves.toEqual({
                completedSessions: null,
                totalVolumeKg: null,
                totalSets: null,
                totalReps: null,
                averageVolumePerSession: null,
                sessionDates: [],
            });
        });

        it("returns the aggregation result without _id", async () => {
            WorkoutLog.aggregate.mockResolvedValue([{
                _id: null,
                completedSessions: 4,
                totalVolumeKg: 12000,
                totalSets: 48,
                totalReps: 380,
                averageVolumePerSession: 3000,
                sessionDates: ["2026-06-02"],
            }]);
            const metrics = await generateWorkoutMetrics(USER_ID, START, END);
            expect(metrics.completedSessions).toBe(4);
            expect(metrics._id).toBeUndefined();
        });
    });
});
