import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/WorkoutPlan.model.js", () => ({
    WorkoutPlan: {
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));

const { WorkoutPlan } = await import("../../../models/WorkoutPlan.model.js");
const { WorkoutPlanService } = await import("../../../services/workoutPlan.service.js");

describe("WorkoutPlanService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("createPlan creates and returns the plan", async () => {
        const plan = { _id: "wp1" };
        WorkoutPlan.create.mockResolvedValue(plan);
        await expect(WorkoutPlanService.createPlan({ title: "PPL" })).resolves.toBe(plan);
        expect(WorkoutPlan.create).toHaveBeenCalledWith({ title: "PPL" });
    });

    describe("getPlans", () => {
        it("paginates sorted by startDate desc", async () => {
            WorkoutPlan.paginate.mockResolvedValue({ docs: [] });
            await WorkoutPlanService.getPlans({ customerId: "u1" }, { page: "2", limit: "4" });
            expect(WorkoutPlan.paginate).toHaveBeenCalledWith(
                { customerId: "u1" },
                expect.objectContaining({ page: 2, limit: 4, sort: { startDate: -1 }, lean: true })
            );
        });
    });

    describe("getPlanById", () => {
        it("returns the plan", async () => {
            const plan = { _id: "wp1" };
            WorkoutPlan.findById.mockReturnValue(mockQuery(plan));
            await expect(WorkoutPlanService.getPlanById("wp1")).resolves.toEqual(plan);
        });

        it("throws 404 when missing", async () => {
            WorkoutPlan.findById.mockReturnValue(mockQuery(null));
            await expect(WorkoutPlanService.getPlanById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updatePlan", () => {
        it("updates with validators", async () => {
            const updated = { _id: "wp1" };
            WorkoutPlan.findByIdAndUpdate.mockResolvedValue(updated);
            await expect(WorkoutPlanService.updatePlan("wp1", { title: "UL" })).resolves.toBe(updated);
            expect(WorkoutPlan.findByIdAndUpdate).toHaveBeenCalledWith(
                "wp1",
                { $set: { title: "UL" } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when missing", async () => {
            WorkoutPlan.findByIdAndUpdate.mockResolvedValue(null);
            await expect(WorkoutPlanService.updatePlan("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deletePlan", () => {
        it("deletes and returns the plan", async () => {
            WorkoutPlan.findByIdAndDelete.mockResolvedValue({ _id: "wp1" });
            await expect(WorkoutPlanService.deletePlan("wp1")).resolves.toEqual({ _id: "wp1" });
        });

        it("throws 404 when missing", async () => {
            WorkoutPlan.findByIdAndDelete.mockResolvedValue(null);
            await expect(WorkoutPlanService.deletePlan("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
