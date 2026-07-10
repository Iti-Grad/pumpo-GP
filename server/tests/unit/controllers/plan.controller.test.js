import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/plan.service.js", () => ({
    PlanService: {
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

const { PlanService } = await import("../../../services/plan.service.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/plan.controller.js");

describe("plan.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createPlan", () => {
        const body = { customerId: "cust1", title: "Bulk", workoutPlanId: "wp1", nutritionPlanId: "np1" };

        it("blocks coaches from assigning to unlinked customers", async () => {
            Profile.findOne.mockResolvedValue(null);
            const req = mockRequest({ user: { _id: "coach1", role: "Coach" }, body });
            const res = mockResponse();
            const next = await runController(controller.createPlan, req, res);

            expectApiError(next, 403);
            expect(PlanService.createPlan).not.toHaveBeenCalled();
        });

        it("creates the plan with defaults and notifies the customer", async () => {
            Profile.findOne
                .mockResolvedValueOnce({ userId: "cust1", coachId: "coach1" }) // link check
                .mockResolvedValueOnce({ fullName: "Coach Jane" });            // coach name
            PlanService.createPlan.mockResolvedValue({ _id: "plan1" });
            const req = mockRequest({ user: { _id: "coach1", role: "Coach", username: "cj" }, body });
            const res = mockResponse();
            await runController(controller.createPlan, req, res);

            expect(PlanService.createPlan).toHaveBeenCalledWith(expect.objectContaining({
                coachId: "coach1",
                customerId: "cust1",
                status: "active",
                isActive: true,
            }));
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "cust1", "coach1", "PLAN_ASSIGNED",
                expect.any(String), expect.stringContaining("Coach Jane"), expect.any(Object)
            );
            expect(res.status).toHaveBeenCalledWith(201);
        });

        it("skips the link check for admins", async () => {
            Profile.findOne.mockResolvedValue(null); // coach-name lookup only
            PlanService.createPlan.mockResolvedValue({ _id: "plan1" });
            const req = mockRequest({ user: { _id: "a1", role: "Admin", username: "root" }, body });
            const res = mockResponse();
            await runController(controller.createPlan, req, res);

            expect(PlanService.createPlan).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    describe("getPlans", () => {
        it("scopes customers to their own plans", async () => {
            PlanService.getPlans.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
            const res = mockResponse();
            await runController(controller.getPlans, req, res);
            expect(PlanService.getPlans).toHaveBeenCalledWith({ customerId: "u1" }, expect.any(Object));
        });

        it("scopes coaches with optional customer filter", async () => {
            PlanService.getPlans.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getPlans, req, res);
            expect(PlanService.getPlans).toHaveBeenCalledWith(
                { coachId: "c1", customerId: "u9" },
                expect.any(Object)
            );
        });
    });

    it("getPlanById returns the plan", async () => {
        PlanService.getPlanById.mockResolvedValue({ _id: "plan1" });
        const req = mockRequest({ params: { id: "plan1" } });
        const res = mockResponse();
        await runController(controller.getPlanById, req, res);
        expect(PlanService.getPlanById).toHaveBeenCalledWith("plan1");
    });

    it("updatePlan updates and notifies the customer", async () => {
        PlanService.updatePlan.mockResolvedValue({ _id: "plan1", customerId: "cust1" });
        const req = mockRequest({ user: { _id: "c1" }, params: { id: "plan1" }, body: { title: "New" } });
        const res = mockResponse();
        await runController(controller.updatePlan, req, res);

        expect(PlanService.updatePlan).toHaveBeenCalledWith("plan1", { title: "New" });
        expect(NotificationService.sendNotification).toHaveBeenCalledWith(
            "cust1", "c1", "PLAN_UPDATED", expect.any(String), expect.any(String), { planId: "plan1" }
        );
    });

    it("deletePlan deletes and notifies the customer", async () => {
        PlanService.deletePlan.mockResolvedValue({ _id: "plan1", customerId: "cust1" });
        const req = mockRequest({ user: { _id: "c1" }, params: { id: "plan1" } });
        const res = mockResponse();
        await runController(controller.deletePlan, req, res);

        expect(PlanService.deletePlan).toHaveBeenCalledWith("plan1");
        expect(NotificationService.sendNotification).toHaveBeenCalledWith(
            "cust1", "c1", "PLAN_DELETED", expect.any(String), expect.any(String), { planId: "plan1" }
        );
    });
});
