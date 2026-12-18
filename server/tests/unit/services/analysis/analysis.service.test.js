import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../../helpers/mockQuery.js";

vi.mock("../../../../services/analysis/contextBuilder.service.js", () => ({
    ContextBuilderService: { generateMonthlyAnalysisContext: vi.fn() },
}));
vi.mock("../../../../services/analysis/analysis.prompt.js", () => ({
    buildAnalysisPrompt: vi.fn(() => "PROMPT"),
}));
vi.mock("../../../../services/analysis/langflow.service.js", () => ({
    LangflowService: { sendToLangflow: vi.fn() },
}));
vi.mock("../../../../models/CheckIn.model.js", () => ({
    CheckIn: { findById: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../../models/AIAnalysis.model.js", () => ({
    AIAnalysis: { findOneAndUpdate: vi.fn(), findOne: vi.fn(), findByIdAndUpdate: vi.fn() },
}));

const { ContextBuilderService } = await import("../../../../services/analysis/contextBuilder.service.js");
const { buildAnalysisPrompt } = await import("../../../../services/analysis/analysis.prompt.js");
const { LangflowService } = await import("../../../../services/analysis/langflow.service.js");
const { CheckIn } = await import("../../../../models/CheckIn.model.js");
const { AIAnalysis } = await import("../../../../models/AIAnalysis.model.js");
const { AnalysisService } = await import("../../../../services/analysis/analysis.service.js");

const validAiResponse = () => ({
    summary: "Doing well",
    overallScore: 82,
    strengths: ["consistency"],
    weaknesses: ["hydration"],
    riskLevel: "low",
});

describe("AnalysisService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("generateCheckinAnalysis", () => {
        it("throws 404 when the check-in is missing", async () => {
            CheckIn.findById.mockReturnValue(mockQuery(null));
            await expect(AnalysisService.generateCheckinAnalysis("nope")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("builds context, calls Langflow, and upserts the analysis with derived adherence", async () => {
            CheckIn.findById.mockReturnValue(mockQuery({
                _id: "chk1", userId: "u1", weekStartDate: "2026-07-06",
            }));
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({
                workoutMetrics: { plannedSessions: 4, completedSessions: 3 },
                nutritionMetrics: { targetCalories: 2000, avgDailyCalories: 1800 },
            });
            LangflowService.sendToLangflow.mockResolvedValue(validAiResponse());
            const saved = { _id: "a1" };
            AIAnalysis.findOneAndUpdate.mockResolvedValue(saved);

            const result = await AnalysisService.generateCheckinAnalysis("chk1");

            expect(result).toBe(saved);
            expect(ContextBuilderService.generateMonthlyAnalysisContext).toHaveBeenCalledWith(
                "u1", expect.any(Date), expect.any(Date)
            );
            expect(buildAnalysisPrompt).toHaveBeenCalled();
            expect(LangflowService.sendToLangflow).toHaveBeenCalledWith("PROMPT");

            const [filter, update, options] = AIAnalysis.findOneAndUpdate.mock.calls[0];
            expect(filter).toEqual({ checkInId: "chk1" });
            expect(update.$set).toMatchObject({
                userId: "u1",
                workoutAdherence: 75,       // 3/4
                nutritionAdherence: 90,     // 1800/2000
                adherenceScore: 83,         // round((75+90)/2)
                summary: "Doing well",
                riskLevel: "low",
            });
            expect(update.$set.recommendations).toBeUndefined();
            expect(options).toEqual({ upsert: true, new: true });
        });

        it("defaults adherence to 100 when metrics are absent", async () => {
            CheckIn.findById.mockReturnValue(mockQuery({ _id: "chk1", userId: "u1", weekStartDate: "2026-07-06" }));
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({});
            LangflowService.sendToLangflow.mockResolvedValue(validAiResponse());
            AIAnalysis.findOneAndUpdate.mockResolvedValue({});

            await AnalysisService.generateCheckinAnalysis("chk1");

            expect(AIAnalysis.findOneAndUpdate.mock.calls[0][1].$set).toMatchObject({
                workoutAdherence: 100,
                nutritionAdherence: 100,
                adherenceScore: 100,
            });
        });

        it("rejects when the AI response fails validation", async () => {
            CheckIn.findById.mockReturnValue(mockQuery({ _id: "chk1", userId: "u1", weekStartDate: "2026-07-06" }));
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({});
            LangflowService.sendToLangflow.mockResolvedValue({ summary: "" }); // invalid

            await expect(AnalysisService.generateCheckinAnalysis("chk1")).rejects.toMatchObject({ statusCode: 500 });
            expect(AIAnalysis.findOneAndUpdate).not.toHaveBeenCalled();
        });
    });

    describe("generateMonthlyAnalysis", () => {
        it("uses the latest check-in id and the AI overallScore", async () => {
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({});
            LangflowService.sendToLangflow.mockResolvedValue(validAiResponse());
            CheckIn.findOne.mockReturnValue(mockQuery({ _id: "chk-latest" }));
            const saved = { _id: "a1" };
            AIAnalysis.findOneAndUpdate.mockResolvedValue(saved);

            const result = await AnalysisService.generateMonthlyAnalysis("u1");

            expect(result).toBe(saved);
            const [filter, update] = AIAnalysis.findOneAndUpdate.mock.calls[0];
            expect(filter).toEqual({ checkInId: "chk-latest" });
            expect(update.$set.adherenceScore).toBe(82);
            expect(update.$set.userId).toBe("u1");
        });

        it("falls back to a generated ObjectId when the customer has no check-ins", async () => {
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({});
            LangflowService.sendToLangflow.mockResolvedValue(validAiResponse());
            CheckIn.findOne.mockReturnValue(mockQuery(null));
            AIAnalysis.findOneAndUpdate.mockResolvedValue({});

            await AnalysisService.generateMonthlyAnalysis("u1");

            const filter = AIAnalysis.findOneAndUpdate.mock.calls[0][0];
            expect(filter.checkInId).toBeDefined();
            expect(String(filter.checkInId)).toMatch(/^[a-f0-9]{24}$/);
        });
    });

    describe("getAnalysisByCheckinId", () => {
        it("returns the analysis", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery({ _id: "a1" }));
            await expect(AnalysisService.getAnalysisByCheckinId("chk1")).resolves.toEqual({ _id: "a1" });
            expect(AIAnalysis.findOne).toHaveBeenCalledWith({ checkInId: "chk1" });
        });

        it("throws 404 when missing", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery(null));
            await expect(AnalysisService.getAnalysisByCheckinId("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateRecommendations", () => {
        it("replaces the recommendations array", async () => {
            const updated = { _id: "a1", recommendations: ["r1"] };
            AIAnalysis.findByIdAndUpdate.mockResolvedValue(updated);

            await expect(AnalysisService.updateRecommendations("a1", ["r1"])).resolves.toBe(updated);
            expect(AIAnalysis.findByIdAndUpdate).toHaveBeenCalledWith(
                "a1",
                { $set: { recommendations: ["r1"] } },
                { new: true }
            );
        });

        it("throws 404 when the analysis is missing", async () => {
            AIAnalysis.findByIdAndUpdate.mockResolvedValue(null);
            await expect(AnalysisService.updateRecommendations("ghost", [])).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
