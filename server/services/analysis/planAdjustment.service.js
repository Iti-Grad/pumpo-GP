import { ContextBuilderService } from "./contextBuilder.service.js";
import { buildPlanAdjustmentPrompt } from "./planAdjustment.prompt.js";
import { answerLanguage, askForData, assertAiAllowed } from "./ai.js";
import { NUTRITION_TARGETS, checkPlanAdjustment, cleanExerciseValue, cleanTarget, exerciseFieldOf } from "./planAdjustment.validator.js";
import { AIAnalysis } from "../../models/AIAnalysis.model.js";
import { WorkoutPlan } from "../../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../../models/NutritionPlan.model.js";
import { PlanAdjustment } from "../../models/PlanAdjustment.model.js";
import { NutritionPlanService, WorkoutPlanService } from "../plan.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { inTransaction } from "../../utils/transaction.js";

class PlanAdjustmentService {
    /**
     * @description Orchestrates the Plan Adjustment Proposal generation for a customer.
     * @param {string} customerId - The target customer ID.
     * @returns {Promise<Object>} The saved pending PlanAdjustment proposal.
     */
    static async generatePlanAdjustment(customerId, language) {
        await assertAiAllowed(customerId);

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
            analysis.recommendations
        );

        // 6. Ask the AI and check its answer against the plans
        const suggestion = await askForData(
            customerId,
            prompt + answerLanguage(language),
            (answer) => checkPlanAdjustment(answer, workoutPlan, nutritionPlan)
        );

        // 7. Save proposal containing references
        const proposal = await PlanAdjustment.create({
            userId: customerId,
            analysisId: analysis._id,
            workoutPlanId: workoutPlan._id,
            nutritionPlanId: nutritionPlan._id,
            status: "pending",
            ...suggestion
        });

        return proposal;
    }

    /**
     * @description Puts the coach's own numbers into a suggestion. Only the suggested value can be
     * changed; what it is about always comes from the stored suggestion.
     * @param {Object} proposal - The PlanAdjustment document (changed in place)
     * @param {Object} [overrides] - { workoutChanges, nutritionChanges }, in the same order as the suggestion
     */
    static _applyOverrides(proposal, overrides) {
        const apply = (changes, edits, clean, nameOf) => changes.forEach((change, i) => {
            const edited = Array.isArray(edits) ? edits[i]?.suggestedValue : undefined;
            if (edited === undefined || edited === null) return;
            const value = clean(change, edited);
            if (value === null) throw new ApiError(400, `The new value for ${nameOf(change)} cannot be used.`, [{ code: "AI_BAD_VALUE", name: nameOf(change) }]);
            change.suggestedValue = value;
        });
        apply(proposal.workoutChanges, overrides?.workoutChanges, (change, value) => cleanExerciseValue(exerciseFieldOf(change.changeType), value), (change) => change.exercise);
        apply(proposal.nutritionChanges, overrides?.nutritionChanges, (change, value) => cleanTarget(value), (change) => change.field);
    }

    /** The plan's exercises with the suggested weights, sets and reps. */
    static _changedExercises(plan, changes) {
        return plan.toObject().exercises.map((exercise) => {
            const own = changes.filter((c) => c.exercise.toLowerCase() === exercise.exerciseName.toLowerCase());
            return { ...exercise, ...Object.fromEntries(own.map((c) => [exerciseFieldOf(c.changeType), c.suggestedValue])) };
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
