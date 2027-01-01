import { ContextBuilderService } from "./contextBuilder.service.js";
import { buildPlanAdjustmentPrompt } from "./planAdjustment.prompt.js";
import { LangflowService } from "./langflow.service.js";
import { validatePlanAdjustmentResponse } from "./planAdjustment.validator.js";
import { AIAnalysis } from "../../models/AIAnalysis.model.js";
import { WorkoutPlan } from "../../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../../models/NutritionPlan.model.js";
import { PlanAdjustment } from "../../models/PlanAdjustment.model.js";
import { NutritionPlanService, WorkoutPlanService } from "../plan.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { inTransaction } from "../../utils/transaction.js";

const NUTRITION_TARGETS = ["targetCalories", "targetProtein", "targetCarbs", "targetFats", "targetWater"];

class PlanAdjustmentService {
    /**
     * @description Orchestrates the Plan Adjustment Proposal generation for a customer.
     * @param {string} customerId - The target customer ID.
     * @returns {Promise<Object>} The saved pending PlanAdjustment proposal.
     */
    static async generatePlanAdjustment(customerId) {
        // 1. Fetch monthly context
        const end = new Date();
        const start = new Date(new Date().setDate(end.getDate() - 30));
        const context = await ContextBuilderService.generateMonthlyAnalysisContext(customerId, start, end);

        // 2. Fetch the latest AIAnalysis
        const analysis = await AIAnalysis.findOne({ userId: customerId }).sort({ generatedAt: -1 });

        // 3. Ensure recommendations exist. If missing, throw ApiError.
        if (!analysis || !analysis.recommendations || analysis.recommendations.length === 0) {
            throw new ApiError(400, "Recommendations must be generated before plan adjustment.");
        }

        // 4. Fetch the plans the client follows now
        const [workoutPlan, nutritionPlan] = await Promise.all([
            WorkoutPlan.findOne({ customerId, status: "active" }),
            NutritionPlan.findOne({ customerId, status: "active" })
        ]);
        if (!workoutPlan || !nutritionPlan) {
            throw new ApiError(400, "Publish a workout plan and a nutrition plan for this client first.");
        }

        // 5. Generate prompt
        const prompt = buildPlanAdjustmentPrompt(
            context,
            {
                summary: analysis.summary,
                adherenceScore: analysis.adherenceScore,
                riskLevel: analysis.riskLevel,
                strengths: analysis.strengths,
                weaknesses: analysis.weaknesses
            },
            analysis.recommendations,
            workoutPlan,
            nutritionPlan
        );

        // 6. Send prompt to Langflow
        const rawResponse = await LangflowService.sendToLangflow(prompt);

        // 7. Validate AI response
        const validatedResponse = validatePlanAdjustmentResponse(rawResponse);

        // 8. Save proposal containing references
        const proposal = await PlanAdjustment.create({
            userId: customerId,
            analysisId: analysis._id,
            workoutPlanId: workoutPlan._id,
            nutritionPlanId: nutritionPlan._id,
            status: "pending",
            summary: validatedResponse.summary,
            workoutChanges: validatedResponse.workoutChanges,
            nutritionChanges: validatedResponse.nutritionChanges
        });

        return proposal;
    }

    /**
     * @description Merges coach-edited suggestedValue overrides onto a proposal's changes in place.
     * Only suggestedValue may be overridden; exercise/field/changeType/currentValue/reason always
     * come from the stored proposal, so the coach can tweak numbers without being able to inject
     * arbitrary fields. Numeric changeTypes (weight/sets) are coerced to Number so the apply logic
     * in approvePlanAdjustment (which checks `typeof === "number"`) still recognizes them.
     * @param {Object} proposal - The PlanAdjustment document (mutated in place).
     * @param {Object} [overrides] - { workoutChanges, nutritionChanges } arrays, positionally aligned.
     */
    static _applyOverrides(proposal, overrides) {
        if (!overrides) return;

        if (Array.isArray(overrides.workoutChanges)) {
            proposal.workoutChanges.forEach((change, i) => {
                const override = overrides.workoutChanges[i];
                if (!override || override.suggestedValue === undefined || override.suggestedValue === null) return;
                const isNumeric = /weight|sets/i.test(change.changeType);
                const parsed = isNumeric ? Number(override.suggestedValue) : override.suggestedValue;
                if (isNumeric && Number.isNaN(parsed)) return;
                change.suggestedValue = parsed;
            });
        }

        if (Array.isArray(overrides.nutritionChanges)) {
            proposal.nutritionChanges.forEach((change, i) => {
                const override = overrides.nutritionChanges[i];
                if (!override || override.suggestedValue === undefined || override.suggestedValue === null) return;
                change.suggestedValue = override.suggestedValue;
            });
        }
    }

    /** The plan's exercises with the suggested weights, sets and reps. */
    static _changedExercises(plan, changes) {
        return plan.toObject().exercises.map((exercise) => {
            const change = changes.find((c) => c.exercise.toLowerCase() === exercise.exerciseName.toLowerCase());
            if (!change) return exercise;
            const type = change.changeType.toLowerCase();
            const value = change.suggestedValue;
            return {
                ...exercise,
                ...(type.includes("weight") && typeof value === "number" && { targetWeight: value }),
                ...(type.includes("sets") && typeof value === "number" && { sets: value }),
                ...(type.includes("reps") && { reps: String(value) })
            };
        });
    }

    /**
     * @description Approves a proposal: publishes a new version of each plan that it changes.
     * @param {string} adjustmentId - The proposal ID.
     * @param {string} coachId - The coach ID approving the proposal.
     * @param {string} [coachNotes] - Optional coach notes.
     * @param {Object} [overrides] - Optional coach-edited { workoutChanges, nutritionChanges } suggestedValue overrides.
     * @returns {Promise<Object>} The client's plans after the change
     */
    static async approvePlanAdjustment(adjustmentId, coachId, coachNotes, overrides) {
        return await inTransaction(async (session) => {
            const proposal = await PlanAdjustment.findById(adjustmentId).session(session);
            if (!proposal) throw new ApiError(404, "Plan adjustment proposal not found.");
            if (proposal.status !== "pending") {
                throw new ApiError(400, `Proposal status is already ${proposal.status}. Only pending proposals can be approved.`);
            }

            let workoutPlan = await WorkoutPlan.findOne({ _id: proposal.workoutPlanId, status: "active" }).session(session);
            let nutritionPlan = await NutritionPlan.findOne({ _id: proposal.nutritionPlanId, status: "active" }).session(session);
            if (!workoutPlan || !nutritionPlan) {
                throw new ApiError(409, "This proposal is outdated because the client's active plan has changed.");
            }

            // The coach may have changed the suggested values
            PlanAdjustmentService._applyOverrides(proposal, overrides);

            if (proposal.workoutChanges.length) {
                workoutPlan = await WorkoutPlanService.publishChanged(workoutPlan, {
                    exercises: PlanAdjustmentService._changedExercises(workoutPlan, proposal.workoutChanges)
                }, session);
            }
            if (proposal.nutritionChanges.length) {
                // Only the daily targets: nothing else may be changed by a suggestion
                const content = Object.fromEntries([...NUTRITION_TARGETS, "meals"].map((key) => [key, nutritionPlan.toObject()[key]]));
                for (const { field, suggestedValue } of proposal.nutritionChanges) {
                    if (NUTRITION_TARGETS.includes(field)) content[field] = suggestedValue;
                }
                nutritionPlan = await NutritionPlanService.publishChanged(nutritionPlan, content, session);
            }

            proposal.status = "approved";
            proposal.approvedBy = coachId;
            proposal.approvedAt = new Date();
            if (coachNotes !== undefined) proposal.coachNotes = coachNotes;
            await proposal.save({ session });
            return { workoutPlan, nutritionPlan };
        });
    }

    /**
     * @description Fetches the most recent plan adjustment proposal for a customer
     * @param {string} customerId - The target customer ID.
     * @returns {Promise<Object|null>} The latest PlanAdjustment document, or null if none exists yet
     */
    static async getLatestPlanAdjustment(customerId) {
        return PlanAdjustment.findOne({ userId: customerId }).sort({ createdAt: -1 }).lean();
    }

    /**
     * @description Rejects a plan adjustment proposal.
     * @param {string} adjustmentId - The proposal ID.
     * @param {string} coachId - The coach ID rejecting the proposal.
     * @param {string} [coachNotes] - Optional coach notes.
     * @returns {Promise<Object>} The updated rejected PlanAdjustment proposal.
     */
    static async rejectPlanAdjustment(adjustmentId, coachId, coachNotes) {
        // 1. Load proposal
        const proposal = await PlanAdjustment.findById(adjustmentId);
        if (!proposal) {
            throw new ApiError(404, "Plan adjustment proposal not found.");
        }

        // 2. Validate pending status
        if (proposal.status !== "pending") {
            throw new ApiError(400, `Proposal status is already ${proposal.status}. Only pending proposals can be rejected.`);
        }

        // 3. Mark status rejected
        proposal.status = "rejected";
        proposal.approvedBy = coachId;
        proposal.approvedAt = new Date();
        if (coachNotes !== undefined) {
            proposal.coachNotes = coachNotes;
        }
        await proposal.save();

        return proposal;
    }
}

export { PlanAdjustmentService };
