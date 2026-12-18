import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/NutritionPlan.model.js", () => ({
    NutritionPlan: {
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));

const { NutritionPlan } = await import("../../../models/NutritionPlan.model.js");
const { NutritionPlanService } = await import("../../../services/nutritionPlan.service.js");

describe("NutritionPlanService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("createPlan creates and returns the plan", async () => {
        const plan = { _id: "np1" };
        NutritionPlan.create.mockResolvedValue(plan);
        await expect(NutritionPlanService.createPlan({ title: "Cut" })).resolves.toBe(plan);
        expect(NutritionPlan.create).toHaveBeenCalledWith({ title: "Cut" });
    });

    describe("getPlans", () => {
        it("paginates sorted by startDate desc", async () => {
            NutritionPlan.paginate.mockResolvedValue({ docs: [] });
            await NutritionPlanService.getPlans({ customerId: "u1" }, { page: "2", limit: "4" });
            expect(NutritionPlan.paginate).toHaveBeenCalledWith(
                { customerId: "u1" },
                expect.objectContaining({ page: 2, limit: 4, sort: { startDate: -1 }, lean: true })
            );
        });
    });

    describe("getPlanById", () => {
        it("returns the plan", async () => {
            const plan = { _id: "np1" };
            NutritionPlan.findById.mockReturnValue(mockQuery(plan));
            await expect(NutritionPlanService.getPlanById("np1")).resolves.toEqual(plan);
        });

        it("throws 404 when missing", async () => {
            NutritionPlan.findById.mockReturnValue(mockQuery(null));
            await expect(NutritionPlanService.getPlanById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updatePlan", () => {
        it("updates with validators", async () => {
            const updated = { _id: "np1" };
            NutritionPlan.findByIdAndUpdate.mockResolvedValue(updated);
            await expect(NutritionPlanService.updatePlan("np1", { title: "Bulk" })).resolves.toBe(updated);
            expect(NutritionPlan.findByIdAndUpdate).toHaveBeenCalledWith(
                "np1",
                { $set: { title: "Bulk" } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when missing", async () => {
            NutritionPlan.findByIdAndUpdate.mockResolvedValue(null);
            await expect(NutritionPlanService.updatePlan("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deletePlan", () => {
        it("deletes and returns the plan", async () => {
            NutritionPlan.findByIdAndDelete.mockResolvedValue({ _id: "np1" });
            await expect(NutritionPlanService.deletePlan("np1")).resolves.toEqual({ _id: "np1" });
        });

        it("throws 404 when missing", async () => {
            NutritionPlan.findByIdAndDelete.mockResolvedValue(null);
            await expect(NutritionPlanService.deletePlan("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
