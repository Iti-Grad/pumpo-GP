import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/WorkoutLog.model.js", () => ({
    WorkoutLog: {
        create: vi.fn(),
        paginate: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}));

const { WorkoutLog } = await import("../../../models/WorkoutLog.model.js");
const { WorkoutService } = await import("../../../services/workout.service.js");

describe("WorkoutService", () => {
    beforeEach(() => vi.clearAllMocks());

    it("createWorkoutLog creates and returns the log", async () => {
        const log = { _id: "w1" };
        WorkoutLog.create.mockResolvedValue(log);
        await expect(WorkoutService.createWorkoutLog({ name: "Push" })).resolves.toBe(log);
        expect(WorkoutLog.create).toHaveBeenCalledWith({ name: "Push" });
    });

    describe("getWorkoutLogs", () => {
        it("paginates with parsed page/limit and date sort", async () => {
            WorkoutLog.paginate.mockResolvedValue({ docs: [] });
            await WorkoutService.getWorkoutLogs({ userId: "u1" }, { page: "2", limit: "5" });
            expect(WorkoutLog.paginate).toHaveBeenCalledWith(
                { userId: "u1" },
                { page: 2, limit: 5, sort: { date: -1 }, lean: true }
            );
        });

        it("falls back to defaults on missing options", async () => {
            WorkoutLog.paginate.mockResolvedValue({});
            await WorkoutService.getWorkoutLogs();
            expect(WorkoutLog.paginate).toHaveBeenCalledWith({}, expect.objectContaining({ page: 1, limit: 10 }));
        });
    });

    describe("getWorkoutLogById", () => {
        it("returns the log", async () => {
            const log = { _id: "w1" };
            WorkoutLog.findById.mockReturnValue(mockQuery(log));
            await expect(WorkoutService.getWorkoutLogById("w1")).resolves.toEqual(log);
        });

        it("throws 404 when missing", async () => {
            WorkoutLog.findById.mockReturnValue(mockQuery(null));
            await expect(WorkoutService.getWorkoutLogById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateWorkoutLog", () => {
        it("updates with validators", async () => {
            const updated = { _id: "w1" };
            WorkoutLog.findByIdAndUpdate.mockResolvedValue(updated);
            await expect(WorkoutService.updateWorkoutLog("w1", { name: "Pull" })).resolves.toBe(updated);
            expect(WorkoutLog.findByIdAndUpdate).toHaveBeenCalledWith(
                "w1",
                { $set: { name: "Pull" } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when missing", async () => {
            WorkoutLog.findByIdAndUpdate.mockResolvedValue(null);
            await expect(WorkoutService.updateWorkoutLog("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("deleteWorkoutLog", () => {
        it("deletes and returns the log", async () => {
            WorkoutLog.findByIdAndDelete.mockResolvedValue({ _id: "w1" });
            await expect(WorkoutService.deleteWorkoutLog("w1")).resolves.toEqual({ _id: "w1" });
        });

        it("throws 404 when missing", async () => {
            WorkoutLog.findByIdAndDelete.mockResolvedValue(null);
            await expect(WorkoutService.deleteWorkoutLog("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
