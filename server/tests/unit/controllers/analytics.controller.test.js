import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/analysis/analytics.service.js", () => ({
    AnalyticsService: { getWorkoutAnalytics: vi.fn(), getNutritionAnalytics: vi.fn() },
}));
vi.mock("../../../services/analysis/contextBuilder.service.js", () => ({
    ContextBuilderService: { generateMonthlyAnalysisContext: vi.fn() },
}));
vi.mock("../../../middleware/permission.middleware.js", () => ({
    verifyCoachOrClientAccess: vi.fn(async () => {}),
}));

const { AnalyticsService } = await import("../../../services/analysis/analytics.service.js");
const { ContextBuilderService } = await import("../../../services/analysis/contextBuilder.service.js");
const { verifyCoachOrClientAccess } = await import("../../../middleware/permission.middleware.js");
const controller = await import("../../../controllers/analytics.controller.js");

describe("analytics.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("getWorkoutLogsAnalytics", () => {
        it("defaults to the caller's own analytics over the last 30 days", async () => {
            AnalyticsService.getWorkoutAnalytics.mockResolvedValue({ completedSessions: 3 });
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
            const res = mockResponse();
            await runController(controller.getWorkoutLogsAnalytics, req, res);

            expect(verifyCoachOrClientAccess).toHaveBeenCalledWith(req, "u1");
            const [target, start, end] = AnalyticsService.getWorkoutAnalytics.mock.calls[0];
            expect(target).toBe("u1");
            expect(end - start).toBeCloseTo(30 * 24 * 60 * 60 * 1000, -4);
            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("respects explicit userId and date range after the access check", async () => {
            AnalyticsService.getWorkoutAnalytics.mockResolvedValue({});
            const req = mockRequest({
                user: { _id: "coach1", role: "Coach" },
                query: { userId: "u9", startDate: "2026-06-01", endDate: "2026-07-01" },
            });
            const res = mockResponse();
            await runController(controller.getWorkoutLogsAnalytics, req, res);

            expect(verifyCoachOrClientAccess).toHaveBeenCalledWith(req, "u9");
            expect(AnalyticsService.getWorkoutAnalytics).toHaveBeenCalledWith(
                "u9", new Date("2026-06-01"), new Date("2026-07-01")
            );
        });

        it("forwards authorization failures", async () => {
            const { ApiError } = await import("../../../utils/ApiError.js");
            verifyCoachOrClientAccess.mockRejectedValue(new ApiError(403, "denied"));
            const req = mockRequest({ user: { _id: "u1" }, query: { userId: "other" } });
            const res = mockResponse();
            const next = await runController(controller.getWorkoutLogsAnalytics, req, res);

            expectApiError(next, 403);
            expect(AnalyticsService.getWorkoutAnalytics).not.toHaveBeenCalled();
        });
    });

    describe("getNutritionLogsAnalytics", () => {
        it("delegates to the nutrition analytics service", async () => {
            AnalyticsService.getNutritionAnalytics.mockResolvedValue({ avgDailyCalories: 2000 });
            const req = mockRequest({ user: { _id: "u1" }, query: {} });
            const res = mockResponse();
            await runController(controller.getNutritionLogsAnalytics, req, res);

            expect(AnalyticsService.getNutritionAnalytics).toHaveBeenCalledWith(
                "u1", expect.any(Date), expect.any(Date)
            );
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: { avgDailyCalories: 2000 } })
            );
        });
    });

    describe("getMonthlyContext", () => {
        it("builds the context for the target user from route params", async () => {
            ContextBuilderService.generateMonthlyAnalysisContext.mockResolvedValue({ ctx: true });
            const req = mockRequest({ user: { _id: "coach1" }, params: { userId: "u9" }, query: {} });
            const res = mockResponse();
            await runController(controller.getMonthlyContext, req, res);

            expect(verifyCoachOrClientAccess).toHaveBeenCalledWith(req, "u9");
            expect(ContextBuilderService.generateMonthlyAnalysisContext).toHaveBeenCalledWith(
                "u9", expect.any(Date), expect.any(Date)
            );
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: { ctx: true } }));
        });
    });
});
