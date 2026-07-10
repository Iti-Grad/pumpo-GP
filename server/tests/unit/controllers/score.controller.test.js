import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";

vi.mock("../../../services/score.service.js", () => ({
    ScoreService: {
        createScore: vi.fn(),
        getScores: vi.fn(),
        getScoreById: vi.fn(),
        updateScore: vi.fn(),
    },
}));
vi.mock("../../../services/ai.service.js", () => ({
    AIService: { generateFeedback: vi.fn() },
}));

const { ScoreService } = await import("../../../services/score.service.js");
const { AIService } = await import("../../../services/ai.service.js");
const controller = await import("../../../controllers/score.controller.js");

describe("score.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createScore", () => {
        it("computes the rounded adherence score and stamps the coach", async () => {
            ScoreService.createScore.mockResolvedValue({ _id: "s1" });
            const req = mockRequest({
                user: { _id: "c1", role: "Coach" },
                body: {
                    userId: "u1", checkInId: "chk1", weekStartDate: "2026-07-06",
                    workoutAdherence: 81, nutritionAdherence: 92, feedback: "nice",
                },
            });
            const res = mockResponse();
            await runController(controller.createScore, req, res);

            expect(ScoreService.createScore).toHaveBeenCalledWith({
                userId: "u1",
                coachId: "c1",
                checkInId: "chk1",
                weekStartDate: "2026-07-06",
                workoutAdherence: 81,
                nutritionAdherence: 92,
                adherenceScore: 87,
                feedback: "nice",
            });
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    describe("getScores", () => {
        it("scopes customers to their own scores", async () => {
            ScoreService.getScores.mockResolvedValue([]);
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
            const res = mockResponse();
            await runController(controller.getScores, req, res);
            expect(ScoreService.getScores).toHaveBeenCalledWith({ userId: "u1" });
        });

        it("scopes coaches with optional userId filter", async () => {
            ScoreService.getScores.mockResolvedValue([]);
            const req = mockRequest({ user: { _id: "c1", role: "Coach" }, query: { userId: "u9" } });
            const res = mockResponse();
            await runController(controller.getScores, req, res);
            expect(ScoreService.getScores).toHaveBeenCalledWith({ coachId: "c1", userId: "u9" });
        });

        it("gives admins an unscoped view", async () => {
            ScoreService.getScores.mockResolvedValue([]);
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, query: {} });
            const res = mockResponse();
            await runController(controller.getScores, req, res);
            expect(ScoreService.getScores).toHaveBeenCalledWith({});
        });
    });

    describe("updateScore", () => {
        const existing = { _id: "s1", coachId: "c1", workoutAdherence: 80, nutritionAdherence: 90 };

        it("rejects coaches who do not own the score", async () => {
            ScoreService.getScoreById.mockResolvedValue(existing);
            const req = mockRequest({ user: { _id: "other", role: "Coach" }, params: { id: "s1" }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.updateScore, req, res);

            expectApiError(next, 403);
            expect(ScoreService.updateScore).not.toHaveBeenCalled();
        });

        it("allows admins regardless of ownership", async () => {
            ScoreService.getScoreById.mockResolvedValue(existing);
            ScoreService.updateScore.mockResolvedValue({ _id: "s1" });
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, params: { id: "s1" }, body: { feedback: "x" } });
            const res = mockResponse();
            await runController(controller.updateScore, req, res);
            expect(ScoreService.updateScore).toHaveBeenCalledWith("s1", { feedback: "x" });
        });

        it("recomputes adherenceScore mixing new and existing values", async () => {
            ScoreService.getScoreById.mockResolvedValue(existing);
            ScoreService.updateScore.mockResolvedValue({ _id: "s1" });
            const req = mockRequest({
                user: { _id: "c1", role: "Coach" },
                params: { id: "s1" },
                body: { workoutAdherence: 60 },
            });
            const res = mockResponse();
            await runController(controller.updateScore, req, res);

            expect(ScoreService.updateScore).toHaveBeenCalledWith("s1", {
                workoutAdherence: 60,
                adherenceScore: 75, // (60 + existing 90) / 2
            });
        });
    });

    describe("generateAIFeedback", () => {
        it("requires userId and weekStartDate", async () => {
            const req = mockRequest({ user: { _id: "c1" }, body: { userId: "u1" } });
            const res = mockResponse();
            const next = await runController(controller.generateAIFeedback, req, res);
            expectApiError(next, 400);
        });

        it("returns generated feedback", async () => {
            AIService.generateFeedback.mockResolvedValue("Great week!");
            const req = mockRequest({ user: { _id: "c1" }, body: { userId: "u1", weekStartDate: "2026-07-06" } });
            const res = mockResponse();
            await runController(controller.generateAIFeedback, req, res);

            expect(AIService.generateFeedback).toHaveBeenCalledWith("u1", "2026-07-06");
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: { feedback: "Great week!" } })
            );
        });
    });
});
