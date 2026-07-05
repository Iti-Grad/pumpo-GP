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
import { Subscription } from "../../models/Subscription.model.js";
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

        // 4. Fetch the active Plan populating workout and nutrition plans
        const activePlan = await Plan.findOne({ customerId, isActive: true })
            .populate("workoutPlanId")
            .populate("nutritionPlanId");

        if (!activePlan) {
            throw new ApiError(404, "Active plan not found for the client.");
        }

        if (!activePlan.workoutPlanId || !activePlan.nutritionPlanId) {
            throw new ApiError(404, "Active WorkoutPlan or NutritionPlan references are missing.");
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
     * @description Approves a plan adjustment proposal inside a transaction.
     * @param {string} adjustmentId - The proposal ID.
     * @param {string} coachId - The coach ID approving the proposal.
     * @param {string} [coachNotes] - Optional coach notes.
     * @param {boolean} [isAdmin=false] - Admin bypass flag.
     * @returns {Promise<Object>} The updated overarching active Plan.
     */
    static async approvePlanAdjustment(adjustmentId, coachId, coachNotes, isAdmin = false) {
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
        if (!isAdmin) {
            if (activePlan.coachId.toString() !== coachId.toString()) {
                throw new ApiError(403, "You are not authorized to approve updates for this client plan.");
            }

            // Check if coach has active subscription with this customer
            const activeSub = await Subscription.findOne({
                customerId: activePlan.customerId,
                coachId,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (!activeSub) {
                throw new ApiError(403, "You do not have an active coaching subscription with this customer");
            }
        }

        // 5. Optimistic Concurrency check
        if (proposal.planVersion !== activePlan.currentVersion) {
            throw new ApiError(409, "This proposal is outdated because the client's active plan has changed.");
        }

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
                        title: `${currentWorkoutPlan.title} (V${(proposal.workoutChanges.length > 0) ? "2" : "1.1"})`,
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
                        title: `${currentNutritionPlan.title} (V${(proposal.nutritionChanges.length > 0) ? "2" : "1.1"})`,
                        status: "active"
                    }], { session });
                    const nutritionPlanV2 = nutritionPlanV2Array[0];

                    // C. Update active Plan references & currentVersion
                    activePlan.workoutPlanId = workoutPlanV2._id;
                    activePlan.nutritionPlanId = nutritionPlanV2._id;
                    activePlan.currentVersion = (activePlan.currentVersion || 1) + 1;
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
                    title: `${currentWorkoutPlan.title} (V${(proposal.workoutChanges.length > 0) ? "2" : "1.1"})`,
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
                    title: `${currentNutritionPlan.title} (V${(proposal.nutritionChanges.length > 0) ? "2" : "1.1"})`,
                    status: "active"
                }]);
                const nutritionPlanV2 = nutritionPlanV2Array[0];

                // C. Update active Plan references & currentVersion
                activePlan.workoutPlanId = workoutPlanV2._id;
                activePlan.nutritionPlanId = nutritionPlanV2._id;
                activePlan.currentVersion = (activePlan.currentVersion || 1) + 1;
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
     * @description Rejects a plan adjustment proposal.
     * @param {string} adjustmentId - The proposal ID.
     * @param {string} coachId - The coach ID rejecting the proposal.
     * @param {string} [coachNotes] - Optional coach notes.
     * @param {boolean} [isAdmin=false] - Admin bypass flag.
     * @returns {Promise<Object>} The updated rejected PlanAdjustment proposal.
     */
    static async rejectPlanAdjustment(adjustmentId, coachId, coachNotes, isAdmin = false) {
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
        if (!isAdmin) {
            if (activePlan.coachId.toString() !== coachId.toString()) {
                throw new ApiError(403, "You are not authorized to reject updates for this client plan.");
            }

            // Check if coach has active subscription with this customer
            const activeSub = await Subscription.findOne({
                customerId: activePlan.customerId,
                coachId,
                status: "active",
                endDate: { $gte: new Date() }
            });
            if (!activeSub) {
                throw new ApiError(403, "You do not have an active coaching subscription with this customer");
            }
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

    /**
     * @description Lists plan adjustments by filter
     * @param {Object} filter - Query filter parameters
     * @returns {Promise<Array>} List of plan adjustments
     */
    static async getPlanAdjustments(filter = {}) {
        return await PlanAdjustment.find(filter).sort({ createdAt: -1 });
    }
}

export { PlanAdjustmentService };
