import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/analysis/analysis.service.js", () => ({
    AnalysisService: {
        getAnalysisByCheckinId: vi.fn(),
        generateMonthlyAnalysis: vi.fn(),
    },
}));
vi.mock("../../../services/analysis/recommendation.service.js", () => ({
    RecommendationService: { generateRecommendations: vi.fn() },
}));

const { AnalysisService } = await import("../../../services/analysis/analysis.service.js");
const { RecommendationService } = await import("../../../services/analysis/recommendation.service.js");
const aiAnalysisController = await import("../../../controllers/aiAnalysis.controller.js");
const analysisController = await import("../../../controllers/analysis.controller.js");
const recommendationController = await import("../../../controllers/recommendation.controller.js");

describe("aiAnalysis.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("getAnalysisByCheckinId returns the analysis for the check-in", async () => {
        AnalysisService.getAnalysisByCheckinId.mockResolvedValue({ _id: "a1" });
        const req = mockRequest({ params: { id: "chk1" } });
        const res = mockResponse();
        await runController(aiAnalysisController.getAnalysisByCheckinId, req, res);

        expect(AnalysisService.getAnalysisByCheckinId).toHaveBeenCalledWith("chk1");
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("forwards 404s from the service", async () => {
        const { ApiError } = await import("../../../utils/ApiError.js");
        AnalysisService.getAnalysisByCheckinId.mockRejectedValue(new ApiError(404, "not found"));
        const req = mockRequest({ params: { id: "chk1" } });
        const res = mockResponse();
        const next = await runController(aiAnalysisController.getAnalysisByCheckinId, req, res);
        expectApiError(next, 404);
    });
});

describe("analysis.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("generateMonthlyAnalysis triggers the pipeline and returns 201", async () => {
        AnalysisService.generateMonthlyAnalysis.mockResolvedValue({ _id: "a1" });
        const req = mockRequest({ params: { customerId: "u1" } });
        const res = mockResponse();
        await runController(analysisController.generateMonthlyAnalysis, req, res);

        expect(AnalysisService.generateMonthlyAnalysis).toHaveBeenCalledWith("u1");
        expect(res.status).toHaveBeenCalledWith(201);
    });
});

describe("recommendation.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    it("generateRecommendations triggers the pipeline and returns 200", async () => {
        RecommendationService.generateRecommendations.mockResolvedValue({ analysisId: "a1", recommendations: [] });
        const req = mockRequest({ params: { customerId: "u1" } });
        const res = mockResponse();
        await runController(recommendationController.generateRecommendations, req, res);

        expect(RecommendationService.generateRecommendations).toHaveBeenCalledWith("u1");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: { analysisId: "a1", recommendations: [] } })
        );
    });
});
