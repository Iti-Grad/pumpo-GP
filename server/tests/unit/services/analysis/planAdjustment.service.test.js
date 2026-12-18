import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";
import { mockQuery } from "../../../helpers/mockQuery.js";

vi.mock("../../../../services/analysis/contextBuilder.service.js", () => ({
    ContextBuilderService: { generateMonthlyAnalysisContext: vi.fn(async () => ({ ctx: true })) },
}));
vi.mock("../../../../services/analysis/planAdjustment.prompt.js", () => ({
    buildPlanAdjustmentPrompt: vi.fn(() => "ADJ_PROMPT"),
}));
vi.mock("../../../../services/analysis/langflow.service.js", () => ({
    LangflowService: { sendToLangflow: vi.fn() },
}));
vi.mock("../../../../services/analysis/planAdjustment.validator.js", () => ({
    validatePlanAdjustmentResponse: vi.fn((r) => r),
}));
vi.mock("../../../../models/AIAnalysis.model.js", () => ({
    AIAnalysis: { findOne: vi.fn() },
}));
vi.mock("../../../../models/Plan.model.js", () => ({
    Plan: { findOne: vi.fn(), findById: vi.fn() },
}));
vi.mock("../../../../models/WorkoutPlan.model.js", () => ({
    WorkoutPlan: { create: vi.fn() },
}));
vi.mock("../../../../models/NutritionPlan.model.js", () => ({
    NutritionPlan: { create: vi.fn() },
}));
vi.mock("../../../../models/PlanAdjustment.model.js", () => ({
    PlanAdjustment: { create: vi.fn(), findById: vi.fn() },
}));

const { LangflowService } = await import("../../../../services/analysis/langflow.service.js");
const { AIAnalysis } = await import("../../../../models/AIAnalysis.model.js");
const { Plan } = await import("../../../../models/Plan.model.js");
const { WorkoutPlan } = await import("../../../../models/WorkoutPlan.model.js");
const { NutritionPlan } = await import("../../../../models/NutritionPlan.model.js");
const { PlanAdjustment } = await import("../../../../models/PlanAdjustment.model.js");
const { PlanAdjustmentService } = await import("../../../../services/analysis/planAdjustment.service.js");

const makeSession = () => ({
    startTransaction: vi.fn(),
    commitTransaction: vi.fn(async () => {}),
    abortTransaction: vi.fn(async () => {}),
    endSession: vi.fn(async () => {}),
});

describe("PlanAdjustmentService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    describe("generatePlanAdjustment", () => {
        const analysisWithRecs = () => ({
            _id: "a1",
            summary: "sum",
            adherenceScore: 80,
            riskLevel: "low",
            strengths: [],
            weaknesses: [],
            recommendations: [{ title: "rec" }],
        });

        it("throws 400 when no analysis or recommendations exist", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery(null));
            await expect(PlanAdjustmentService.generatePlanAdjustment("u1")).rejects.toMatchObject({ statusCode: 400 });

            AIAnalysis.findOne.mockReturnValue(mockQuery({ recommendations: [] }));
            await expect(PlanAdjustmentService.generatePlanAdjustment("u1")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 404 when there is no active plan", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery(analysisWithRecs()));
            Plan.findOne.mockReturnValue(mockQuery(null));
            await expect(PlanAdjustmentService.generatePlanAdjustment("u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("throws 404 when workout/nutrition references are missing", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery(analysisWithRecs()));
            Plan.findOne.mockReturnValue(mockQuery({ _id: "plan1", workoutPlanId: null, nutritionPlanId: {} }));
            await expect(PlanAdjustmentService.generatePlanAdjustment("u1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("creates a pending proposal from the validated AI response", async () => {
            AIAnalysis.findOne.mockReturnValue(mockQuery(analysisWithRecs()));
            Plan.findOne.mockReturnValue(mockQuery({
                _id: "plan1",
                currentVersion: 3,
                workoutPlanId: { _id: "wp1" },
                nutritionPlanId: { _id: "np1" },
            }));
            LangflowService.sendToLangflow.mockResolvedValue({
                summary: "Adjust",
                workoutChanges: [{ exercise: "Squat", changeType: "weight", suggestedValue: 105 }],
                nutritionChanges: [{ field: "targetCalories", suggestedValue: 2100 }],
            });
            const proposal = { _id: "adj1", status: "pending" };
            PlanAdjustment.create.mockResolvedValue(proposal);

            const result = await PlanAdjustmentService.generatePlanAdjustment("u1");

            expect(result).toBe(proposal);
            expect(PlanAdjustment.create).toHaveBeenCalledWith({
                userId: "u1",
                analysisId: "a1",
                currentPlanId: "plan1",
                planVersion: 3,
                status: "pending",
                summary: "Adjust",
                workoutChanges: [{ exercise: "Squat", changeType: "weight", suggestedValue: 105 }],
                nutritionChanges: [{ field: "targetCalories", suggestedValue: 2100 }],
            });
        });
    });

    describe("approvePlanAdjustment", () => {
        const makeProposal = (overrides = {}) => ({
            _id: "adj1",
            status: "pending",
            currentPlanId: "plan1",
            planVersion: 2,
            workoutChanges: [{ exercise: "Squat", changeType: "increase weight", suggestedValue: 110 }],
            nutritionChanges: [{ field: "targetCalories", suggestedValue: 2100 }],
            save: vi.fn(async () => {}),
            ...overrides,
        });

        const makeActivePlan = (overrides = {}) => ({
            _id: "plan1",
            coachId: "coach1",
            currentVersion: 2,
            workoutPlanId: {
                _id: "wp1",
                coachId: "coach1",
                customerId: "u1",
                title: "PPL",
                description: "d",
                startDate: "2026-06-01",
                endDate: "2026-08-01",
                exercises: [
                    { exerciseName: "Squat", sets: 3, reps: "5", targetWeight: 100 },
                    { exerciseName: "Bench", sets: 3, reps: "8", targetWeight: 60 },
                ],
            },
            nutritionPlanId: {
                _id: "np1",
                title: "Cut",
                targetCalories: 2300,
                toObject: () => ({ _id: "np1", title: "Cut", targetCalories: 2300, createdAt: "x", updatedAt: "y" }),
            },
            save: vi.fn(async () => {}),
            ...overrides,
        });

        it("throws 404 when the proposal is missing", async () => {
            PlanAdjustment.findById.mockResolvedValue(null);
            await expect(PlanAdjustmentService.approvePlanAdjustment("ghost", "coach1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("throws 400 for non-pending proposals", async () => {
            PlanAdjustment.findById.mockResolvedValue(makeProposal({ status: "approved" }));
            await expect(PlanAdjustmentService.approvePlanAdjustment("adj1", "coach1")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 403 when a different coach tries to approve", async () => {
            PlanAdjustment.findById.mockResolvedValue(makeProposal());
            Plan.findById.mockReturnValue(mockQuery(makeActivePlan({ coachId: "other-coach" })));
            await expect(PlanAdjustmentService.approvePlanAdjustment("adj1", "coach1")).rejects.toMatchObject({ statusCode: 403 });
        });

        it("throws 409 when the plan version has moved on", async () => {
            PlanAdjustment.findById.mockResolvedValue(makeProposal({ planVersion: 1 }));
            Plan.findById.mockReturnValue(mockQuery(makeActivePlan({ currentVersion: 2 })));
            await expect(PlanAdjustmentService.approvePlanAdjustment("adj1", "coach1")).rejects.toMatchObject({ statusCode: 409 });
        });

        it("clones both plans with changes applied, bumps the version, and approves the proposal", async () => {
            const proposal = makeProposal();
            const activePlan = makeActivePlan();
            PlanAdjustment.findById.mockResolvedValue(proposal);
            Plan.findById
                .mockReturnValueOnce(mockQuery(activePlan))                 // load for approval
                .mockReturnValueOnce(mockQuery({ _id: "plan1", updated: true })); // final populated fetch
            vi.spyOn(mongoose, "startSession").mockResolvedValue(makeSession());
            WorkoutPlan.create.mockResolvedValue([{ _id: "wp2" }]);
            NutritionPlan.create.mockResolvedValue([{ _id: "np2" }]);

            const result = await PlanAdjustmentService.approvePlanAdjustment("adj1", "coach1", "looks good");

            // Workout clone applies the weight change only to the matching exercise
            const workoutCreateArg = WorkoutPlan.create.mock.calls[0][0][0];
            expect(workoutCreateArg.exercises[0]).toMatchObject({ exerciseName: "Squat", targetWeight: 110 });
            expect(workoutCreateArg.exercises[1]).toMatchObject({ exerciseName: "Bench", targetWeight: 60 });
            expect(workoutCreateArg.status).toBe("active");

            // Nutrition clone applies field-level changes and strips identity fields
            const nutritionCreateArg = NutritionPlan.create.mock.calls[0][0][0];
            expect(nutritionCreateArg.targetCalories).toBe(2100);
            expect(nutritionCreateArg._id).toBeUndefined();

            expect(activePlan.workoutPlanId).toBe("wp2");
            expect(activePlan.nutritionPlanId).toBe("np2");
            expect(activePlan.currentVersion).toBe(3);
            expect(activePlan.save).toHaveBeenCalled();

            expect(proposal.status).toBe("approved");
            expect(proposal.approvedBy).toBe("coach1");
            expect(proposal.coachNotes).toBe("looks good");
            expect(proposal.save).toHaveBeenCalled();

            expect(result).toEqual({ _id: "plan1", updated: true });
        });
    });

    describe("rejectPlanAdjustment", () => {
        it("throws 404 when the proposal is missing", async () => {
            PlanAdjustment.findById.mockResolvedValue(null);
            await expect(PlanAdjustmentService.rejectPlanAdjustment("ghost", "coach1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("throws 400 for non-pending proposals", async () => {
            PlanAdjustment.findById.mockResolvedValue({ status: "rejected" });
            await expect(PlanAdjustmentService.rejectPlanAdjustment("adj1", "coach1")).rejects.toMatchObject({ statusCode: 400 });
        });

        it("throws 403 for a coach who does not own the plan", async () => {
            PlanAdjustment.findById.mockResolvedValue({ status: "pending", currentPlanId: "plan1" });
            Plan.findById.mockResolvedValue({ coachId: "other" });
            await expect(PlanAdjustmentService.rejectPlanAdjustment("adj1", "coach1")).rejects.toMatchObject({ statusCode: 403 });
        });

        it("marks the proposal rejected with notes", async () => {
            const proposal = { status: "pending", currentPlanId: "plan1", save: vi.fn(async () => {}) };
            PlanAdjustment.findById.mockResolvedValue(proposal);
            Plan.findById.mockResolvedValue({ coachId: "coach1" });

            const result = await PlanAdjustmentService.rejectPlanAdjustment("adj1", "coach1", "not now");

            expect(result.status).toBe("rejected");
            expect(result.approvedBy).toBe("coach1");
            expect(result.coachNotes).toBe("not now");
            expect(proposal.save).toHaveBeenCalled();
        });
    });
});
