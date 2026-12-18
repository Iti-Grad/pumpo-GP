import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/Plan.model.js", () => {
    const Plan = vi.fn(function (data) {
        Object.assign(this, data);
        this.save = vi.fn().mockResolvedValue(this);
    });
    Plan.findOne = vi.fn();
    Plan.paginate = vi.fn();
    Plan.findById = vi.fn();
    Plan.findByIdAndUpdate = vi.fn();
    Plan.findByIdAndDelete = vi.fn();
    return { Plan };
});

const { Plan } = await import("../../../models/Plan.model.js");
const { PlanService } = await import("../../../services/plan.service.js");

describe("PlanService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createPlan", () => {
        it("saves and returns a new plan", async () => {
            const result = await PlanService.createPlan({ customerId: "u1", isActive: false });

            expect(result.customerId).toBe("u1");
            expect(result.save).toHaveBeenCalled();
            expect(Plan.findOne).not.toHaveBeenCalled();
        });

        it("rejects an active plan when the customer already has one", async () => {
            Plan.findOne.mockResolvedValue({ _id: "existing" });

            await expect(
                PlanService.createPlan({ customerId: "u1", isActive: true })
            ).rejects.toMatchObject({ statusCode: 400 });
            expect(Plan.findOne).toHaveBeenCalledWith({ customerId: "u1", isActive: true });
        });

        it("allows an active plan when none exists", async () => {
            Plan.findOne.mockResolvedValue(null);
            const result = await PlanService.createPlan({ customerId: "u1", isActive: true });
            expect(result.save).toHaveBeenCalled();
        });
    });

    describe("getPlans", () => {
        it("paginates with plan title population", async () => {
            Plan.paginate.mockResolvedValue({ docs: [] });
            await PlanService.getPlans({ customerId: "u1" }, { page: 2, limit: 5 });
            expect(Plan.paginate).toHaveBeenCalledWith(
                { customerId: "u1" },
                expect.objectContaining({
                    page: 2,
                    limit: 5,
                    sort: { createdAt: -1 },
                    populate: expect.arrayContaining([
                        expect.objectContaining({ path: "workoutPlanId" }),
                        expect.objectContaining({ path: "nutritionPlanId" }),
                    ]),
                })
            );
        });
    });

    describe("getPlanById", () => {
        it("returns the populated plan", async () => {
            const plan = { _id: "p1" };
            Plan.findById.mockReturnValue(mockQuery(plan));
            await expect(PlanService.getPlanById("p1")).resolves.toEqual(plan);
        });

        it("throws 404 when missing", async () => {
            Plan.findById.mockReturnValue(mockQuery(null));
            await expect(PlanService.getPlanById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updatePlan", () => {
        it("updates without activation checks when isActive is not set", async () => {
            const updated = { _id: "p1" };
            Plan.findByIdAndUpdate.mockResolvedValue(updated);

            await expect(PlanService.updatePlan("p1", { notes: "x" })).resolves.toBe(updated);
            expect(Plan.findById).not.toHaveBeenCalled();
            expect(Plan.findByIdAndUpdate).toHaveBeenCalledWith("p1", { notes: "x" }, { new: true, runValidators: true });
        });

        it("rejects activation when another active plan exists for the customer", async () => {
            Plan.findById.mockResolvedValue({ _id: "p1", customerId: "u1" });
            Plan.findOne.mockResolvedValue({ _id: "other-active" });

            await expect(PlanService.updatePlan("p1", { isActive: true })).rejects.toMatchObject({ statusCode: 400 });
            expect(Plan.findOne).toHaveBeenCalledWith({ customerId: "u1", isActive: true, _id: { $ne: "p1" } });
        });

        it("throws 404 when activating a missing plan", async () => {
            Plan.findById.mockResolvedValue(null);
            await expect(PlanService.updatePlan("nope", { isActive: true })).rejects.toMatchObject({ statusCode: 404 });
        });

        it("allows activation when no other active plan exists", async () => {
            Plan.findById.mockResolvedValue({ _id: "p1", customerId: "u1" });
            Plan.findOne.mockResolvedValue(null);
            const updated = { _id: "p1", isActive: true };
            Plan.findByIdAndUpdate.mockResolvedValue(updated);

            await expect(PlanService.updatePlan("p1", { isActive: true })).resolves.toBe(updated);
        });

        it("throws 404 when the update target vanished", async () => {
            Plan.findByIdAndUpdate.mockResolvedValue(null);
            await expect(PlanService.updatePlan("p1", { notes: "x" })).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deletePlan", () => {
        it("deletes and returns the plan", async () => {
            Plan.findByIdAndDelete.mockResolvedValue({ _id: "p1" });
            await expect(PlanService.deletePlan("p1")).resolves.toEqual({ _id: "p1" });
        });

        it("throws 404 when missing", async () => {
            Plan.findByIdAndDelete.mockResolvedValue(null);
            await expect(PlanService.deletePlan("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
