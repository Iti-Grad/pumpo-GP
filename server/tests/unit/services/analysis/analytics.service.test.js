import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../../services/aggregations/workout.aggregation.js", () => ({
    generateWorkoutMetrics: vi.fn(async () => ({ completedSessions: 3 })),
}));
vi.mock("../../../../services/aggregations/nutrition.aggregation.js", () => ({
    generateNutritionMetrics: vi.fn(async () => ({ avgDailyCalories: 2000 })),
}));
vi.mock("../../../../services/aggregations/biometrics.aggregation.js", () => ({
    generateBodyMetrics: vi.fn(),
}));
vi.mock("../../../../services/aggregations/checkin.aggregation.js", () => ({
    generateCheckInMetrics: vi.fn(),
}));
vi.mock("../../../../services/aggregations/consistency.aggregation.js", () => ({
    generateLoggingConsistency: vi.fn(),
}));

const { generateWorkoutMetrics } = await import("../../../../services/aggregations/workout.aggregation.js");
const { generateNutritionMetrics } = await import("../../../../services/aggregations/nutrition.aggregation.js");
const { AnalyticsService } = await import("../../../../services/analysis/analytics.service.js");

describe("AnalyticsService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getWorkoutAnalytics delegates to the workout aggregation", async () => {
        const result = await AnalyticsService.getWorkoutAnalytics("u1", "2026-06-01", "2026-07-01");
        expect(result).toEqual({ completedSessions: 3 });
        expect(generateWorkoutMetrics).toHaveBeenCalledWith("u1", "2026-06-01", "2026-07-01");
    });

    it("getNutritionAnalytics delegates to the nutrition aggregation", async () => {
        const result = await AnalyticsService.getNutritionAnalytics("u1", "2026-06-01", "2026-07-01");
        expect(result).toEqual({ avgDailyCalories: 2000 });
        expect(generateNutritionMetrics).toHaveBeenCalledWith("u1", "2026-06-01", "2026-07-01");
    });
});
