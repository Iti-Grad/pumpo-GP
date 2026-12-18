import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../models/Score.model.js", () => ({
    AdherenceScore: {
        create: vi.fn(),
        find: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
    },
}));

const { AdherenceScore } = await import("../../../models/Score.model.js");
const { ScoreService } = await import("../../../services/score.service.js");

describe("ScoreService", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createScore", () => {
        it("creates and returns the score", async () => {
            const score = { _id: "s1", value: 85 };
            AdherenceScore.create.mockResolvedValue(score);

            const result = await ScoreService.createScore({ value: 85 });
            expect(result).toBe(score);
            expect(AdherenceScore.create).toHaveBeenCalledWith({ value: 85 });
        });
    });

    describe("getScores", () => {
        it("finds by filter sorted by most recent week", async () => {
            const scores = [{ _id: "s1" }];
            const query = mockQuery(scores);
            AdherenceScore.find.mockReturnValue(query);

            const result = await ScoreService.getScores({ userId: "u1" });
            expect(result).toEqual(scores);
            expect(AdherenceScore.find).toHaveBeenCalledWith({ userId: "u1" });
            expect(query.sort).toHaveBeenCalledWith("-weekStartDate");
        });

        it("defaults to an empty filter", async () => {
            AdherenceScore.find.mockReturnValue(mockQuery([]));
            await ScoreService.getScores();
            expect(AdherenceScore.find).toHaveBeenCalledWith({});
        });
    });

    describe("getScoreById", () => {
        it("returns the score", async () => {
            const score = { _id: "s1" };
            AdherenceScore.findById.mockReturnValue(mockQuery(score));
            await expect(ScoreService.getScoreById("s1")).resolves.toEqual(score);
        });

        it("throws 404 when missing", async () => {
            AdherenceScore.findById.mockReturnValue(mockQuery(null));
            await expect(ScoreService.getScoreById("nope")).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe("updateScore", () => {
        it("updates with validators", async () => {
            const updated = { _id: "s1", value: 90 };
            AdherenceScore.findByIdAndUpdate.mockResolvedValue(updated);

            const result = await ScoreService.updateScore("s1", { value: 90 });
            expect(result).toBe(updated);
            expect(AdherenceScore.findByIdAndUpdate).toHaveBeenCalledWith(
                "s1",
                { $set: { value: 90 } },
                { new: true, runValidators: true }
            );
        });

        it("throws 404 when missing", async () => {
            AdherenceScore.findByIdAndUpdate.mockResolvedValue(null);
            await expect(ScoreService.updateScore("nope", {})).rejects.toMatchObject({ statusCode: 404 });
        });
    });
});
