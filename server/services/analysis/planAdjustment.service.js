import mongoose from "mongoose";
import { ContextBuilderService } from "./contextBuilder.service.js";
import { buildPlanAdjustmentPrompt } from "./planAdjustment.prompt.js";
import { LangflowService } from "./langflow.service.js";
import { validatePlanAdjustmentResponse } from "./planAdjustment.validator.js";
import { AIAnalysis } from "../../models/AIAnalysis.model.js";
import { Plan } from "../../models/Plan.model.js";
import { WorkoutPlan } from "../../models/WorkoutPlan.model.js";
import { NutritionPlan } from "../../models/NutritionPlan.model.js";
import { PlanAdjustment } from "../../models/PlanAdjustment.model.js";
import { ApiError } from "../../utils/ApiError.js";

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

        // 4. Fetch the active Plan populating workout and nutrition plans (falling back to the latest past plan if none is active)
        let activePlan = await Plan.findOne({ customerId, isActive: true })
            .populate("workoutPlanId")
            .populate("nutritionPlanId");

        if (!activePlan) {
            activePlan = await Plan.findOne({ customerId })
                .sort({ createdAt: -1 })
                .populate("workoutPlanId")
                .populate("nutritionPlanId");
        }

        // Auto-link: If no overarching Plan exists, but they have assigned workout and nutrition plans, dynamically link them
        if (!activePlan) {
            const workoutPlan = await WorkoutPlan.findOne({ customerId }).sort({ createdAt: -1 });
            const nutritionPlan = await NutritionPlan.findOne({ customerId }).sort({ createdAt: -1 });

            if (workoutPlan && nutritionPlan) {
                const newPlan = await Plan.create({
                    coachId: workoutPlan.coachId,
                    customerId,
                    workoutPlanId: workoutPlan._id,
                    nutritionPlanId: nutritionPlan._id,
                    title: workoutPlan.title || "My Fitness Plan",
                    goal: workoutPlan.description || "General Fitness",
                    plannedSessions: (workoutPlan.exercises && workoutPlan.exercises.length) ? workoutPlan.exercises.length : 12,
                    startDate: workoutPlan.startDate || new Date(),
                    endDate: workoutPlan.endDate || new Date(new Date().setDate(new Date().getDate() + 30)),
                    status: "active",
                    isActive: true
                });
                
                activePlan = await Plan.findById(newPlan._id)
                    .populate("workoutPlanId")
                    .populate("nutritionPlanId");
            }
        }

        if (!activePlan) {
            throw new ApiError(404, "No fitness plan (active or past) found for the client.");
        }

        if (!activePlan.workoutPlanId || !activePlan.nutritionPlanId) {
            throw new ApiError(404, "WorkoutPlan or NutritionPlan references are missing from the client's plan.");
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
            activePlan.workoutPlanId,
            activePlan.nutritionPlanId
        );

        // 6. Send prompt to Langflow
        const rawResponse = await LangflowService.sendToLangflow(prompt);

        // 7. Validate AI response
        const validatedResponse = validatePlanAdjustmentResponse(rawResponse);

        // 8. Save proposal containing references
        const proposal = await PlanAdjustment.create({
            userId: customerId,
            analysisId: analysis._id,
            currentPlanId: activePlan._id,
            planVersion: activePlan.currentVersion || 1,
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

    /**
     * @description Builds the title for a new plan version: strips any previous
     * "(V…)" suffix so repeated approvals don't stack suffixes ("Plan (V2) (V2)"),
     * then appends the actual next version number.
     * @param {string} title - The current plan title.
     * @param {number} version - The next plan version number.
     * @returns {string} e.g. "Push Day (V3)".
     */
    static _versionedTitle(title, version) {
        return `${title.replace(/\s*\(V[\d.]+\)$/i, "")} (V${version})`;
    }

    /**
     * @description Approves a plan adjustment proposal inside a transaction.
     * @param {string} adjustmentId - The proposal ID.
     * @param {string} coachId - The coach ID approving the proposal.
     * @param {string} [coachNotes] - Optional coach notes.
     * @param {Object} [overrides] - Optional coach-edited { workoutChanges, nutritionChanges } suggestedValue overrides.
     * @returns {Promise<Object>} The updated overarching active Plan.
     */
    static async approvePlanAdjustment(adjustmentId, coachId, coachNotes, overrides) {
        // 1. Load proposal
        const proposal = await PlanAdjustment.findById(adjustmentId);
        if (!proposal) {
            throw new ApiError(404, "Plan adjustment proposal not found.");
        }

        // 2. Validate pending status
        if (proposal.status !== "pending") {
            throw new ApiError(400, `Proposal status is already ${proposal.status}. Only pending proposals can be approved.`);
        }

        // 3. Load active Plan and populate WorkoutPlan and NutritionPlan
        const activePlan = await Plan.findById(proposal.currentPlanId)
            .populate("workoutPlanId")
            .populate("nutritionPlanId");

        if (!activePlan) {
            throw new ApiError(404, "Active plan associated with the proposal not found.");
        }

        // 4. Coach Ownership Authorization check
        if (activePlan.coachId.toString() !== coachId.toString()) {
            throw new ApiError(403, "You are not authorized to approve updates for this client plan.");
        }

        // 5. Optimistic Concurrency check
        if (proposal.planVersion !== activePlan.currentVersion) {
            throw new ApiError(409, "This proposal is outdated because the client's active plan has changed.");
        }

        // 5b. Apply any coach edits to the proposed suggestedValue fields before applying
        PlanAdjustmentService._applyOverrides(proposal, overrides);

        const nextVersion = (activePlan.currentVersion || 1) + 1;

        // 6. Execute approval inside MongoDB Transaction (with Standalone deployment fallback)
        const session = await mongoose.startSession();
        let updatedPlanId;
        try {
            let hasTxSupport = true;
            try {
                session.startTransaction();
            } catch (txError) {
                hasTxSupport = false;
            }

            if (hasTxSupport) {
                try {
                    const currentWorkoutPlan = activePlan.workoutPlanId;
                    if (!currentWorkoutPlan) {
                        throw new ApiError(404, "Current WorkoutPlan not found.");
                    }

                    const currentNutritionPlan = activePlan.nutritionPlanId;
                    if (!currentNutritionPlan) {
                        throw new ApiError(404, "Current NutritionPlan not found.");
                    }

                    // A. Clone WorkoutPlan exercises and apply proposed workoutChanges
                    const newExercises = currentWorkoutPlan.exercises.map(ex => {
                        const change = proposal.workoutChanges.find(c => c.exercise.toLowerCase() === ex.exerciseName.toLowerCase());
                        if (change) {
                            const updatedEx = ex.toObject ? ex.toObject() : { ...ex };
                            if (change.changeType.toLowerCase().includes("weight") && typeof change.suggestedValue === "number") {
                                updatedEx.targetWeight = change.suggestedValue;
                            }
                            if (change.changeType.toLowerCase().includes("sets") && typeof change.suggestedValue === "number") {
                                updatedEx.sets = change.suggestedValue;
                            }
                            if (change.changeType.toLowerCase().includes("reps")) {
                                updatedEx.reps = String(change.suggestedValue);
                            }
                            return updatedEx;
                        }
                        return ex.toObject ? ex.toObject() : { ...ex };
                    });

                    // Save WorkoutPlan V2
                    const workoutPlanV2Array = await WorkoutPlan.create([{
                        coachId: currentWorkoutPlan.coachId,
                        customerId: currentWorkoutPlan.customerId,
                        title: PlanAdjustmentService._versionedTitle(currentWorkoutPlan.title, nextVersion),
                        description: currentWorkoutPlan.description,
                        exercises: newExercises,
                        startDate: currentWorkoutPlan.startDate,
                        endDate: currentWorkoutPlan.endDate,
                        status: "active"
                    }], { session });
                    const workoutPlanV2 = workoutPlanV2Array[0];

                    // B. Clone NutritionPlan and apply proposed nutritionChanges
                    const clonedNutritionData = currentNutritionPlan.toObject ? currentNutritionPlan.toObject() : { ...currentNutritionPlan };
                    delete clonedNutritionData._id;
                    delete clonedNutritionData.createdAt;
                    delete clonedNutritionData.updatedAt;

                    proposal.nutritionChanges.forEach(change => {
                        const fieldName = change.field;
                        if (fieldName in clonedNutritionData) {
                            clonedNutritionData[fieldName] = change.suggestedValue;
                        }
                    });

                    // Save NutritionPlan V2
                    const nutritionPlanV2Array = await NutritionPlan.create([{
                        ...clonedNutritionData,
                        title: PlanAdjustmentService._versionedTitle(currentNutritionPlan.title, nextVersion),
                        status: "active"
                    }], { session });
                    const nutritionPlanV2 = nutritionPlanV2Array[0];

                    // C. Retire superseded V1 plans so only the V2 clones remain active,
                    // then update active Plan references & currentVersion
                    currentWorkoutPlan.status = "completed";
                    await currentWorkoutPlan.save({ session });
                    currentNutritionPlan.status = "completed";
                    await currentNutritionPlan.save({ session });

                    activePlan.workoutPlanId = workoutPlanV2._id;
                    activePlan.nutritionPlanId = nutritionPlanV2._id;
                    activePlan.currentVersion = nextVersion;
                    await activePlan.save({ session });

                    // D. Update proposal status to approved
                    proposal.status = "approved";
                    proposal.approvedBy = coachId;
                    proposal.approvedAt = new Date();
                    if (coachNotes !== undefined) {
                        proposal.coachNotes = coachNotes;
                    }
                    await proposal.save({ session });

                    await session.commitTransaction();
                    updatedPlanId = activePlan._id;
                } catch (err) {
                    await session.abortTransaction();
                    if (err.message.includes("Transaction numbers are only allowed")) {
                        console.warn("[PlanAdjustmentService] Standalone DB detected. Retrying without transaction...");
                        hasTxSupport = false;
                    } else {
                        throw err;
                    }
                }
            }

            if (!hasTxSupport) {
                const currentWorkoutPlan = activePlan.workoutPlanId;
                if (!currentWorkoutPlan) {
                    throw new ApiError(404, "Current WorkoutPlan not found.");
                }

                const currentNutritionPlan = activePlan.nutritionPlanId;
                if (!currentNutritionPlan) {
                    throw new ApiError(404, "Current NutritionPlan not found.");
                }

                // A. Clone WorkoutPlan exercises and apply proposed workoutChanges
                const newExercises = currentWorkoutPlan.exercises.map(ex => {
                    const change = proposal.workoutChanges.find(c => c.exercise.toLowerCase() === ex.exerciseName.toLowerCase());
                    if (change) {
                        const updatedEx = ex.toObject ? ex.toObject() : { ...ex };
                        if (change.changeType.toLowerCase().includes("weight") && typeof change.suggestedValue === "number") {
                            updatedEx.targetWeight = change.suggestedValue;
                        }
                        if (change.changeType.toLowerCase().includes("sets") && typeof change.suggestedValue === "number") {
                            updatedEx.sets = change.suggestedValue;
                        }
                        if (change.changeType.toLowerCase().includes("reps")) {
                            updatedEx.reps = String(change.suggestedValue);
                        }
                        return updatedEx;
                    }
                    return ex.toObject ? ex.toObject() : { ...ex };
                });

                // Save WorkoutPlan V2
                const workoutPlanV2Array = await WorkoutPlan.create([{
                    coachId: currentWorkoutPlan.coachId,
                    customerId: currentWorkoutPlan.customerId,
                    title: PlanAdjustmentService._versionedTitle(currentWorkoutPlan.title, nextVersion),
                    description: currentWorkoutPlan.description,
                    exercises: newExercises,
                    startDate: currentWorkoutPlan.startDate,
                    endDate: currentWorkoutPlan.endDate,
                    status: "active"
                }]);
                const workoutPlanV2 = workoutPlanV2Array[0];

                // B. Clone NutritionPlan and apply proposed nutritionChanges
                const clonedNutritionData = currentNutritionPlan.toObject ? currentNutritionPlan.toObject() : { ...currentNutritionPlan };
                delete clonedNutritionData._id;
                delete clonedNutritionData.createdAt;
                delete clonedNutritionData.updatedAt;

                proposal.nutritionChanges.forEach(change => {
                    const fieldName = change.field;
                    if (fieldName in clonedNutritionData) {
                        clonedNutritionData[fieldName] = change.suggestedValue;
                    }
                });

                // Save NutritionPlan V2
                const nutritionPlanV2Array = await NutritionPlan.create([{
                    ...clonedNutritionData,
                    title: PlanAdjustmentService._versionedTitle(currentNutritionPlan.title, nextVersion),
                    status: "active"
                }]);
                const nutritionPlanV2 = nutritionPlanV2Array[0];

                // C. Retire superseded V1 plans so only the V2 clones remain active,
                // then update active Plan references & currentVersion
                currentWorkoutPlan.status = "completed";
                await currentWorkoutPlan.save();
                currentNutritionPlan.status = "completed";
                await currentNutritionPlan.save();

                activePlan.workoutPlanId = workoutPlanV2._id;
                activePlan.nutritionPlanId = nutritionPlanV2._id;
                activePlan.currentVersion = nextVersion;
                activePlan.status = "active";
                activePlan.isActive = true;
                await activePlan.save();

                // D. Update proposal status to approved
                proposal.status = "approved";
                proposal.approvedBy = coachId;
                proposal.approvedAt = new Date();
                if (coachNotes !== undefined) {
                    proposal.coachNotes = coachNotes;
                }
                await proposal.save();

                updatedPlanId = activePlan._id;
            }
        } catch (err) {
            console.error("[PlanAdjustmentService] Process aborted:", err.message);
            throw err;
        } finally {
            await session.endSession();
        }

        // Return fully populated updated plan
        return await Plan.findById(updatedPlanId).populate("workoutPlanId nutritionPlanId");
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

        // 3. Load active plan for authorization
        const activePlan = await Plan.findById(proposal.currentPlanId);
        if (!activePlan) {
            throw new ApiError(404, "Active plan associated with the proposal not found.");
        }

        // 4. Coach Ownership Authorization check
        if (activePlan.coachId.toString() !== coachId.toString()) {
            throw new ApiError(403, "You are not authorized to reject updates for this client plan.");
        }

        // 5. Mark status rejected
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
