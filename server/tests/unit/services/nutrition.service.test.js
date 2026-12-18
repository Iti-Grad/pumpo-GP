import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/NutritionLog.model.js", () => ({
    NutritionLog: {
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));

const { NutritionLog } = await import("../../../models/NutritionLog.model.js");
const { NutritionService } = await import("../../../services/nutrition.service.js");

describe("NutritionService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("createNutritionLog creates and returns the log", async () => {
        const log = { _id: "n1" };
        NutritionLog.create.mockResolvedValue(log);
        await expect(NutritionService.createNutritionLog({ meal: "x" })).resolves.toBe(log);
        expect(NutritionLog.create).toHaveBeenCalledWith({ meal: "x" });
    });

    describe("getNutritionLogs", () => {
        it("paginates with parsed page/limit and date sort", async () => {
            NutritionLog.paginate.mockResolvedValue({ docs: [] });
            await NutritionService.getNutritionLogs({ userId: "u1" }, { page: "2", limit: "5" });
            expect(NutritionLog.paginate).toHaveBeenCalledWith(
                { userId: "u1" },
                { page: 2, limit: 5, sort: { date: -1 }, lean: true }
            );
        });

        it("falls back to page 1 / limit 10 on invalid values", async () => {
            NutritionLog.paginate.mockResolvedValue({});
            await NutritionService.getNutritionLogs({}, { page: "abc", limit: undefined });
            expect(NutritionLog.paginate).toHaveBeenCalledWith({}, expect.objectContaining({ page: 1, limit: 10 }));
        });
    });

    describe("getNutritionLogById", () => {
        it("returns the log", async () => {
            const log = { _id: "n1" };
            NutritionLog.findById.mockReturnValue(mockQuery(log));
            await expect(NutritionService.getNutritionLogById("n1")).resolves.toEqual(log);
        });

        it("throws 404 when missing", async () => {
            NutritionLog.findById.mockReturnValue(mockQuery(null));
            await expect(NutritionService.getNutritionLogById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateNutritionLog", () => {
        it("updates with validators", async () => {
            const updated = { _id: "n1" };
            NutritionLog.findByIdAndUpdate.mockResolvedValue(updated);
            await expect(NutritionService.updateNutritionLog("n1", { meal: "y" })).resolves.toBe(updated);
            expect(NutritionLog.findByIdAndUpdate).toHaveBeenCalledWith(
                "n1",
                { $set: { meal: "y" } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when missing", async () => {
            NutritionLog.findByIdAndUpdate.mockResolvedValue(null);
            await expect(NutritionService.updateNutritionLog("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deleteNutritionLog", () => {
        it("deletes and returns the log", async () => {
            NutritionLog.findByIdAndDelete.mockResolvedValue({ _id: "n1" });
            await expect(NutritionService.deleteNutritionLog("n1")).resolves.toEqual({ _id: "n1" });
        });

        it("throws 404 when missing", async () => {
            NutritionLog.findByIdAndDelete.mockResolvedValue(null);
            await expect(NutritionService.deleteNutritionLog("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
