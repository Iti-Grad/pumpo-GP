import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/workout.service.js", () => ({
    WorkoutService: {
        createWorkoutLog: vi.fn(),
        getWorkoutLogs: vi.fn(),
        getWorkoutLogById: vi.fn(),
        updateWorkoutLog: vi.fn(),
        deleteWorkoutLog: vi.fn(),
    },
}));
vi.mock("../../../services/workoutPlan.service.js", () => ({
    WorkoutPlanService: {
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

const { WorkoutService } = await import("../../../services/workout.service.js");
const { WorkoutPlanService } = await import("../../../services/workoutPlan.service.js");
const { NotificationService } = await import("../../../services/notification.service.js");
const { Profile } = await import("../../../models/Profile.model.js");
const controller = await import("../../../controllers/workout.controller.js");

describe("workout.controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    describe("createWorkoutLog", () => {
        it("logs for the customer themselves and notifies their coach", async () => {
            Profile.findOne.mockResolvedValue({ coachId: "coach1", fullName: "Jane" });
            WorkoutService.createWorkoutLog.mockResolvedValue({ _id: "w1" });
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", username: "jane" },
                body: { date: "2026-07-09", exercises: [], overallNotes: "n" },
            });
            const res = mockResponse();
            await runController(controller.createWorkoutLog, req, res);

            expect(WorkoutService.createWorkoutLog).toHaveBeenCalledWith({
                userId: "u1", coachId: "coach1", date: "2026-07-09", exercises: [], overallNotes: "n",
            });
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "coach1", "u1", "WORKOUT_LOG_SUBMITTED",
                expect.any(String), expect.stringContaining("Jane"), { workoutLogId: "w1" }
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
            const next = await runController(controller.createWorkoutLog, req, res);

            expectApiError(next, 403);
            expect(WorkoutService.createWorkoutLog).not.toHaveBeenCalled();
        });

        it("lets a coach log for their own linked customer without notifying", async () => {
            Profile.findOne
                .mockResolvedValueOnce({ userId: "cust1", coachId: "coach1" }) // assignment check
                .mockResolvedValueOnce({ coachId: "coach1" });                 // owner profile
            WorkoutService.createWorkoutLog.mockResolvedValue({ _id: "w1" });
            const req = mockRequest({
                user: { _id: "coach1", role: "Coach" },
                body: { userId: "cust1", date: "2026-07-09" },
            });
            const res = mockResponse();
            await runController(controller.createWorkoutLog, req, res);

            expect(WorkoutService.createWorkoutLog).toHaveBeenCalledWith(
                expect.objectContaining({ userId: "cust1", coachId: "coach1" })
            );
            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });

        it("skips coach notification when the customer has no coach", async () => {
            Profile.findOne.mockResolvedValue(null);
            WorkoutService.createWorkoutLog.mockResolvedValue({ _id: "w1" });
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, body: {} });
            const res = mockResponse();
            await runController(controller.createWorkoutLog, req, res);

            expect(WorkoutService.createWorkoutLog).toHaveBeenCalledWith(expect.objectContaining({ coachId: null }));
            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });
    });

    describe("getWorkoutLogs", () => {
        it.each([
            ["Customer", { _id: "u1" }, {}, { userId: "u1" }],
            ["Coach", { _id: "c1" }, { userId: "u9" }, { coachId: "c1", userId: "u9" }],
            ["Admin", { _id: "a1" }, { userId: "u9" }, { userId: "u9" }],
        ])("applies %s scoping", async (role, user, query, expectedFilter) => {
            WorkoutService.getWorkoutLogs.mockResolvedValue({ docs: [] });
            const req = mockRequest({ user: { ...user, role }, query });
            const res = mockResponse();
            await runController(controller.getWorkoutLogs, req, res);
            expect(WorkoutService.getWorkoutLogs).toHaveBeenCalledWith(expectedFilter, expect.any(Object));
        });
    });

    it("getWorkoutLogById accepts the id from params or query", async () => {
        WorkoutService.getWorkoutLogById.mockResolvedValue({ _id: "w1" });
        const res = mockResponse();
        await runController(controller.getWorkoutLogById, mockRequest({ params: {}, query: { id: "w1" } }), res);
        expect(WorkoutService.getWorkoutLogById).toHaveBeenCalledWith("w1");
    });

    describe("updateWorkoutLog", () => {
        it("updates and notifies the coach when a customer edits", async () => {
            WorkoutService.updateWorkoutLog.mockResolvedValue({ _id: "w1", coachId: "coach1" });
            Profile.findOne.mockResolvedValue({ fullName: "Jane" });
            const req = mockRequest({
                user: { _id: "u1", role: "Customer", username: "jane" },
                params: { id: "w1" },
                body: { overallNotes: "edited" },
            });
            const res = mockResponse();
            await runController(controller.updateWorkoutLog, req, res);

            expect(WorkoutService.updateWorkoutLog).toHaveBeenCalledWith("w1", { overallNotes: "edited" });
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "coach1", "u1", "LOG_UPDATED_BY_CLIENT",
                expect.any(String), expect.any(String), { workoutLogId: "w1" }
            );
        });

        it("does not notify when a coach edits", async () => {
            WorkoutService.updateWorkoutLog.mockResolvedValue({ _id: "w1", coachId: "coach1" });
            const req = mockRequest({ user: { _id: "coach1", role: "Coach" }, params: { id: "w1" }, body: {} });
            const res = mockResponse();
            await runController(controller.updateWorkoutLog, req, res);
            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });
    });

    it("deleteWorkoutLog deletes by id", async () => {
        WorkoutService.deleteWorkoutLog.mockResolvedValue({});
        const res = mockResponse();
        await runController(controller.deleteWorkoutLog, mockRequest({ params: { id: "w1" }, query: {} }), res);
        expect(WorkoutService.deleteWorkoutLog).toHaveBeenCalledWith("w1");
    });

    describe("createWorkoutPlan", () => {
        it("blocks coaches from assigning to unlinked customers", async () => {
            Profile.findOne.mockResolvedValue(null);
            const req = mockRequest({ user: { _id: "coach1", role: "Coach" }, body: { customerId: "u9" } });
            const res = mockResponse();
            const next = await runController(controller.createWorkoutPlan, req, res);
            expectApiError(next, 403);
        });

        it("creates the plan and notifies the customer", async () => {
            Profile.findOne
                .mockResolvedValueOnce({ userId: "cust1", coachId: "coach1" })
                .mockResolvedValueOnce({ fullName: "Coach Jane" });
            WorkoutPlanService.createPlan.mockResolvedValue({ _id: "wp1" });
            const req = mockRequest({
                user: { _id: "coach1", role: "Coach", username: "cj" },
                body: { customerId: "cust1", title: "PPL", exercises: [] },
            });
            const res = mockResponse();
            await runController(controller.createWorkoutPlan, req, res);

            expect(WorkoutPlanService.createPlan).toHaveBeenCalledWith(
                expect.objectContaining({ coachId: "coach1", customerId: "cust1", title: "PPL" })
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledWith(
                "cust1", "coach1", "WORKOUT_PLAN_ASSIGNED",
                expect.any(String), expect.stringContaining("Coach Jane"), expect.any(Object)
            );
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    it("getWorkoutPlans scopes customers to their own plans", async () => {
        WorkoutPlanService.getPlans.mockResolvedValue({ docs: [] });
        const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
        const res = mockResponse();
        await runController(controller.getWorkoutPlans, req, res);
        expect(WorkoutPlanService.getPlans).toHaveBeenCalledWith({ customerId: "u1" }, expect.any(Object));
    });

    it("getWorkoutPlanById fetches by param", async () => {
        WorkoutPlanService.getPlanById.mockResolvedValue({ _id: "wp1" });
        const res = mockResponse();
        await runController(controller.getWorkoutPlanById, mockRequest({ params: { id: "wp1" } }), res);
        expect(WorkoutPlanService.getPlanById).toHaveBeenCalledWith("wp1");
    });

    it("updateWorkoutPlan notifies the plan's customer", async () => {
        WorkoutPlanService.updatePlan.mockResolvedValue({ _id: "wp1", customerId: "cust1" });
        const req = mockRequest({ user: { _id: "coach1" }, params: { id: "wp1" }, body: { title: "New" } });
        const res = mockResponse();
        await runController(controller.updateWorkoutPlan, req, res);

        expect(NotificationService.sendNotification).toHaveBeenCalledWith(
            "cust1", "coach1", "PLAN_UPDATED",
            expect.any(String), expect.any(String), { planId: "wp1", planType: "workout" }
        );
    });

    it("deleteWorkoutPlan notifies the plan's customer", async () => {
        WorkoutPlanService.deletePlan.mockResolvedValue({ _id: "wp1", customerId: "cust1" });
        const req = mockRequest({ user: { _id: "coach1" }, params: { id: "wp1" } });
        const res = mockResponse();
        await runController(controller.deleteWorkoutPlan, req, res);

        expect(NotificationService.sendNotification).toHaveBeenCalledWith(
            "cust1", "coach1", "PLAN_DELETED",
            expect.any(String), expect.any(String), { planId: "wp1", planType: "workout" }
        );
    });
});
