import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("../../../models/WorkoutLog.model.js", () => ({
    WorkoutLog: { find: vi.fn() },
}));
vi.mock("../../../models/NutritionLog.model.js", () => ({
    NutritionLog: { find: vi.fn() },
}));

const { WorkoutLog } = await import("../../../models/WorkoutLog.model.js");
const { NutritionLog } = await import("../../../models/NutritionLog.model.js");
const { AIService } = await import("../../../services/ai.service.js");

const sampleWorkout = {
    date: "2026-07-06",
    status: "completed",
    overallNotes: "solid",
    exercises: [{ exerciseName: "Squat", sets: 3, reps: 5, weight: 100, notes: "" }],
};
const sampleNutrition = {
    date: "2026-07-06",
    totalDailyCalories: 2200,
    meals: [{ mealName: "Lunch", calories: 700, protein: 40, carbs: 60, fat: 20 }],
};

describe("AIService", () => {
    const originalKey = process.env.GEMINI_API_KEY;

    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        process.env.GEMINI_API_KEY = originalKey ?? "";
        if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
        vi.unstubAllGlobals();
    });

    describe("generateFeedback", () => {
        it("queries logs within the 7-day window", async () => {
            delete process.env.GEMINI_API_KEY;
            WorkoutLog.find.mockResolvedValue([]);
            NutritionLog.find.mockResolvedValue([]);

            await AIService.generateFeedback("u1", "2026-07-06");

            const query = WorkoutLog.find.mock.calls[0][0];
            expect(query.userId).toBe("u1");
            expect(query.date.$gte).toEqual(new Date("2026-07-06"));
            expect(query.date.$lt).toEqual(new Date("2026-07-13"));
            expect(NutritionLog.find).toHaveBeenCalledWith(expect.objectContaining({ userId: "u1" }));
        });

        it("uses the template fallback when GEMINI_API_KEY is not set", async () => {
            delete process.env.GEMINI_API_KEY;
            WorkoutLog.find.mockResolvedValue([]);
            NutritionLog.find.mockResolvedValue([]);

            const feedback = await AIService.generateFeedback("u1", "2026-07-06");
            expect(feedback).toContain("We missed you this week");
        });

        it("returns trimmed Gemini text on success", async () => {
            process.env.GEMINI_API_KEY = "test-key";
            WorkoutLog.find.mockResolvedValue([sampleWorkout]);
            NutritionLog.find.mockResolvedValue([sampleNutrition]);
            const fetchMock = vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({
                    candidates: [{ content: { parts: [{ text: "  Great week!  " }] } }],
                }),
            });
            vi.stubGlobal("fetch", fetchMock);

            const feedback = await AIService.generateFeedback("u1", "2026-07-06");

            expect(feedback).toBe("Great week!");
            expect(fetchMock).toHaveBeenCalledWith(
                expect.stringContaining("key=test-key"),
                expect.objectContaining({ method: "POST" })
            );
            const body = JSON.parse(fetchMock.mock.calls[0][1].body);
            expect(body.contents[0].parts[0].text).toContain("Squat");
            expect(body.contents[0].parts[0].text).toContain("Lunch");
        });

        it("falls back to the template when the API responds non-OK", async () => {
            process.env.GEMINI_API_KEY = "test-key";
            WorkoutLog.find.mockResolvedValue([sampleWorkout]);
            NutritionLog.find.mockResolvedValue([]);
            vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));

            const feedback = await AIService.generateFeedback("u1", "2026-07-06");
            expect(feedback).toContain("You logged 1 workout sessions");
        });

        it("falls back when Gemini returns an empty candidate", async () => {
            process.env.GEMINI_API_KEY = "test-key";
            WorkoutLog.find.mockResolvedValue([]);
            NutritionLog.find.mockResolvedValue([sampleNutrition]);
            vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));

            const feedback = await AIService.generateFeedback("u1", "2026-07-06");
            expect(feedback).toContain("kept track of your nutrition for 1 days");
        });
    });

    describe("generateFallbackFeedback", () => {
        it("encourages a fresh start when nothing was logged", () => {
            expect(AIService.generateFallbackFeedback([], [])).toContain("We missed you this week");
        });

        it("praises high training frequency", () => {
            const feedback = AIService.generateFallbackFeedback(
                [sampleWorkout, sampleWorkout, sampleWorkout, sampleWorkout],
                [sampleNutrition, sampleNutrition, sampleNutrition, sampleNutrition, sampleNutrition]
            );
            expect(feedback).toContain("training frequency was excellent");
            expect(feedback).toContain("Keep up the high standard");
        });

        it("nudges toward more logging at low frequency", () => {
            const feedback = AIService.generateFallbackFeedback([sampleWorkout], [sampleNutrition]);
            expect(feedback).toContain("at least 3-4 logged workouts");
            expect(feedback).toContain("log your daily meals consistently");
        });
    });
});
