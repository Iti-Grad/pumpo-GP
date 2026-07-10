import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/analysis/planAdjustment.service.js", () => ({
    PlanAdjustmentService: {
        generatePlanAdjustment: vi.fn(),
        approvePlanAdjustment: vi.fn(),
        rejectPlanAdjustment: vi.fn(),
    },
}));

const { PlanAdjustmentService } = await import("../../../services/analysis/planAdjustment.service.js");
const controller = await import("../../../controllers/planAdjustment.controller.js");

const VALID_ID = "507f1f77bcf86cd799439011";

describe("planAdjustment.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("generatePlanAdjustment", () => {
        it("rejects malformed customer ids with 404", async () => {
            const req = mockRequest({ params: { customerId: "not-an-id" } });
            const res = mockResponse();
            const next = await runController(controller.generatePlanAdjustment, req, res);

            expectApiError(next, 404);
            expect(PlanAdjustmentService.generatePlanAdjustment).not.toHaveBeenCalled();
        });

        it("returns 201 with the generated proposal", async () => {
            PlanAdjustmentService.generatePlanAdjustment.mockResolvedValue({ _id: "adj1" });
            const req = mockRequest({ params: { customerId: VALID_ID } });
            const res = mockResponse();
            await runController(controller.generatePlanAdjustment, req, res);

            expect(PlanAdjustmentService.generatePlanAdjustment).toHaveBeenCalledWith(VALID_ID);
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    describe("approvePlanAdjustment", () => {
        it("rejects malformed adjustment ids with 404", async () => {
            const req = mockRequest({ user: { _id: "c1" }, params: { adjustmentId: "bad" }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.approvePlanAdjustment, req, res);
            expectApiError(next, 404);
        });

        it("approves with the coach id and notes", async () => {
            PlanAdjustmentService.approvePlanAdjustment.mockResolvedValue({ _id: "plan1" });
            const req = mockRequest({
                user: { _id: "c1" },
                params: { adjustmentId: VALID_ID },
                body: { coachNotes: "ok" },
            });
            const res = mockResponse();
            await runController(controller.approvePlanAdjustment, req, res);

            expect(PlanAdjustmentService.approvePlanAdjustment).toHaveBeenCalledWith(VALID_ID, "c1", "ok");
            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("handles a missing body gracefully", async () => {
            PlanAdjustmentService.approvePlanAdjustment.mockResolvedValue({});
            const req = mockRequest({ user: { _id: "c1" }, params: { adjustmentId: VALID_ID }, body: undefined });
            const res = mockResponse();
            const next = await runController(controller.approvePlanAdjustment, req, res);

            expect(next).not.toHaveBeenCalled();
            expect(PlanAdjustmentService.approvePlanAdjustment).toHaveBeenCalledWith(VALID_ID, "c1", undefined);
        });
    });

    describe("rejectPlanAdjustment", () => {
        it("rejects the proposal with notes", async () => {
            PlanAdjustmentService.rejectPlanAdjustment.mockResolvedValue({ status: "rejected" });
            const req = mockRequest({
                user: { _id: "c1" },
                params: { adjustmentId: VALID_ID },
                body: { coachNotes: "no" },
            });
            const res = mockResponse();
            await runController(controller.rejectPlanAdjustment, req, res);

            expect(PlanAdjustmentService.rejectPlanAdjustment).toHaveBeenCalledWith(VALID_ID, "c1", "no");
            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("forwards service errors", async () => {
            const { ApiError } = await import("../../../utils/ApiError.js");
            PlanAdjustmentService.rejectPlanAdjustment.mockRejectedValue(new ApiError(409, "outdated"));
            const req = mockRequest({ user: { _id: "c1" }, params: { adjustmentId: VALID_ID }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.rejectPlanAdjustment, req, res);
            expectApiError(next, 409);
        });
    });
});
