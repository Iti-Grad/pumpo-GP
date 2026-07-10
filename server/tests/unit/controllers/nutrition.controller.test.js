import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/nutrition.service.js", () => ({
    NutritionService: {
        createNutritionLog: vi.fn(),
        getNutritionLogs: vi.fn(),
        getNutritionLogById: vi.fn(),
        updateNutritionLog: vi.fn(),
        deleteNutritionLog: vi.fn(),
    },
}));
vi.mock("../../../services/nutritionPlan.service.js", () => ({
    NutritionPlanService: {
        createPlan: vi.fn(),
        getPlans: vi.fn(),
        getPlanById: vi.fn(),
        updatePlan: vi.fn(),
        deletePlan: vi.fn(),
    },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOne: vi.fn() },
}));

const { NutritionService } = await import("../../../services/nutrition.service.js");
const { NutritionPlanService } = await import("../../../services/nutritionPlan.service.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/nutrition.controller.js");

describe("nutrition.controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("createNutritionLog", () => {
        it("creates a log for the customer and notifies their coach", async () => {
            Profile.findOne.mockResolvedValue({ coachId: "coach1", fullName: "Jane" });
            NutritionService.createNutritionLog.mockResolvedValue({ _id: "n1" });
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", username: "jane" },
                body: { date: "2026-07-09", meals: [] },
            });
            const res = mockResponse();
            await runController(controller.createNutritionLog, req, res);

            expect(NutritionService.createNutritionLog).toHaveBeenCalledWith(
                expect.objectContaining({ userId: "u1", coachId: "coach1", meals: [] })
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "coach1", "u1", "NUTRITION_LOG_SUBMITTED",
                expect.any(String), expect.stringContaining("Jane"), { nutritionLogId: "n1" }
            );
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("blocks a coach from logging for an unassigned customer", async () => {
            Profile.findOne.mockResolvedValue(null);
            const req = mockRequest({
                user: { _id: "coach1", role: "Coach" },
                body: { userId: "stranger" },
            });
            const res = mockResponse();
            const next = await runController(controller.createNutritionLog, req, res);

            expectApiError(next, 403);
            expect(NutritionService.createNutritionLog).not.toHaveBeenCalled();
        });
    });

    describe("getNutritionLogs", () => {
        it.each([
            ["Customer", { _id: "u1" }, {}, { userId: "u1" }],
            ["Coach", { _id: "c1" }, { userId: "u9" }, { coachId: "c1", userId: "u9" }],
            ["Admin", { _id: "a1" }, { userId: "u9" }, { userId: "u9" }],
        ])("applies %s scoping", async (role, user, query, expectedFilter) => {
            NutritionService.getNutritionLogs.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { ...user, role }, query });
            const res = mockResponse();
            await runController(controller.getNutritionLogs, req, res);
            expect(NutritionService.getNutritionLogs).toHaveBeenCalledWith(expectedFilter, expect.any(Object));
        });
    });

    it("getNutritionLogById fetches by param", async () => {
        NutritionService.getNutritionLogById.mockResolvedValue({ _id: "n1" });
        const res = mockResponse();
        await runController(controller.getNutritionLogById, mockRequest({ params: { id: "n1" } }), res);
        expect(NutritionService.getNutritionLogById).toHaveBeenCalledWith("n1");
    });

    it("updateNutritionLog updates by param", async () => {
        NutritionService.updateNutritionLog.mockResolvedValue({ _id: "n1", coachId: null });
        const req = mockRequest({ user: { _id: "u1", role: "Customer" }, params: { id: "n1" }, body: { meals: [] } });
        const res = mockResponse();
        await runController(controller.updateNutritionLog, req, res);
        expect(NutritionService.updateNutritionLog).toHaveBeenCalledWith("n1", { meals: [] });
    });

    it("deleteNutritionLog deletes by param", async () => {
        NutritionService.deleteNutritionLog.mockResolvedValue({});
        const req = mockRequest({ user: { _id: "u1", role: "Customer" }, params: { id: "n1" } });
        const res = mockResponse();
        await runController(controller.deleteNutritionLog, req, res);
        expect(NutritionService.deleteNutritionLog).toHaveBeenCalledWith("n1");
    });

    describe("nutrition plans", () => {
        it("createNutritionPlan blocks coaches from unlinked customers", async () => {
            Profile.findOne.mockResolvedValue(null);
            const req = mockRequest({ user: { _id: "coach1", role: "Coach" }, body: { customerId: "u9" } });
            const res = mockResponse();
            const next = await runController(controller.createNutritionPlan, req, res);
            expectApiError(next, 403);
            expect(NutritionPlanService.createPlan).not.toHaveBeenCalled();
        });

        it("createNutritionPlan creates and notifies the customer", async () => {
            Profile.findOne
                .mockResolvedValueOnce({ userId: "cust1", coachId: "coach1" })
                .mockResolvedValueOnce({ fullName: "Coach Jane" });
            NutritionPlanService.createPlan.mockResolvedValue({ _id: "np1" });
            const req = mockRequest({
                user: { _id: "coach1", role: "Coach", username: "cj" },
                body: { customerId: "cust1", title: "Cut" },
            });
            const res = mockResponse();
            await runController(controller.createNutritionPlan, req, res);

            expect(NutritionPlanService.createPlan).toHaveBeenCalledWith(
                expect.objectContaining({ coachId: "coach1", customerId: "cust1" })
            );
            expect(NotificationService.sendNotification).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("getNutritionPlans scopes coaches with optional customer filter", async () => {
            NutritionPlanService.getPlans.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getNutritionPlans, req, res);
            expect(NutritionPlanService.getPlans).toHaveBeenCalledWith(
                { coachId: "c1", customerId: "u9" },
                expect.any(Object)
            );
        });

        it("updateNutritionPlan notifies the plan's customer", async () => {
            NutritionPlanService.updatePlan.mockResolvedValue({ _id: "np1", customerId: "cust1" });
            const req = mockRequest({ user: { _id: "coach1" }, params: { id: "np1" }, body: {} });
            const res = mockResponse();
            await runController(controller.updateNutritionPlan, req, res);
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "cust1", "coach1", "PLAN_UPDATED", expect.any(String), expect.any(String), expect.any(Object)
            );
        });

        it("deleteNutritionPlan notifies the plan's customer", async () => {
            NutritionPlanService.deletePlan.mockResolvedValue({ _id: "np1", customerId: "cust1" });
            const req = mockRequest({ user: { _id: "coach1" }, params: { id: "np1" } });
            const res = mockResponse();
            await runController(controller.deleteNutritionPlan, req, res);
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "cust1", "coach1", "PLAN_DELETED", expect.any(String), expect.any(String), expect.any(Object)
            );
        });
    });
});
