import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../../helpers/mockQuery.js";

vi.mock("../../../../services/analysis/contextBuilder.service.js", () => ({
    ContextBuilderService: { generateMonthlyAnalysisContext: vi.fn(async () => ({ ctx: true })) },
}));
vi.mock("../../../../services/analysis/recommendation.prompt.js", () => ({
    buildRecommendationPrompt: vi.fn(() => "REC_PROMPT"),
}));
vi.mock("../../../../services/analysis/langflow.service.js", () => ({
    LangflowService: { sendToLangflow: vi.fn() },
}));
vi.mock("../../../../services/analysis/recommendation.validator.js", () => ({
    validateRecommendationsResponse: vi.fn((r) => r),
}));
vi.mock("../../../../models/AIAnalysis.model.js", () => ({
    AIAnalysis: { findOne: vi.fn() },
}));
vi.mock("../../../../services/analysis/analysis.service.js", () => ({
    AnalysisService: { updateRecommendations: vi.fn(async () => ({})) },
}));

const { ContextBuilderService } = await import("../../../../services/analysis/contextBuilder.service.js");
const { buildRecommendationPrompt } = await import("../../../../services/analysis/recommendation.prompt.js");
const { LangflowService } = await import("../../../../services/analysis/langflow.service.js");
const { validateRecommendationsResponse } = await import("../../../../services/analysis/recommendation.validator.js");
const { AIAnalysis } = await import("../../../../models/AIAnalysis.model.js");
const { AnalysisService } = await import("../../../../services/analysis/analysis.service.js");
const { RecommendationService } = await import("../../../../services/analysis/recommendation.service.js");

describe("RecommendationService.generateRecommendations", () => {
    beforeEach(() => vi.clearAllMocks());

    it("throws 400 when no prior analysis exists", async () => {
        AIAnalysis.findOne.mockReturnValue(mockQuery(null));
        await expect(RecommendationService.generateRecommendations("u1")).rejects.toMatchObject({ statusCode: 400 });
        expect(LangflowService.sendToLangflow).not.toHaveBeenCalled();
    });

    it("builds the prompt from the latest analysis and persists validated recommendations", async () => {
        const analysis = {
            _id: "a1",
            summary: "sum",
            adherenceScore: 80,
            riskLevel: "low",
            strengths: ["s"],
            weaknesses: ["w"],
        };
        AIAnalysis.findOne.mockReturnValue(mockQuery(analysis));
        const recs = { recommendations: [{ title: "Sleep more" }] };
        LangflowService.sendToLangflow.mockResolvedValue(recs);

        const result = await RecommendationService.generateRecommendations("u1");

        expect(ContextBuilderService.generateMonthlyAnalysisContext).toHaveBeenCalledWith(
            "u1", expect.any(Date), expect.any(Date)
        );
        expect(buildRecommendationPrompt).toHaveBeenCalledWith(
            { ctx: true },
            { summary: "sum", adherenceScore: 80, riskLevel: "low", strengths: ["s"], weaknesses: ["w"] },
            expect.any(Date), expect.any(Date)
        );
        expect(LangflowService.sendToLangflow).toHaveBeenCalledWith("REC_PROMPT");
        expect(validateRecommendationsResponse).toHaveBeenCalledWith(recs);
        expect(AnalysisService.updateRecommendations).toHaveBeenCalledWith("a1", recs.recommendations);
        expect(result).toEqual({ analysisId: "a1", recommendations: recs.recommendations });
    });

    it("propagates validation failures without saving", async () => {
        AIAnalysis.findOne.mockReturnValue(mockQuery({ _id: "a1" }));
        LangflowService.sendToLangflow.mockResolvedValue({});
        validateRecommendationsResponse.mockImplementation(() => {
            throw Object.assign(new Error("invalid"), { statusCode: 500 });
        });

        await expect(RecommendationService.generateRecommendations("u1")).rejects.toMatchObject({ statusCode: 500 });
        expect(AnalysisService.updateRecommendations).not.toHaveBeenCalled();
    });
});
