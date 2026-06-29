import { ApiError } from "../../utils/ApiError.js";

/**
 * @description Validates the JSON response from Langflow for the Plan Adjustment workflow.
 * @param {Object} response - Parsed JSON object from Langflow
 * @returns {Object} The validated response
 * @throws {ApiError} If validation fails
 */
export const validatePlanAdjustmentResponse = (response) => {
    const errors = [];

    if (!response || typeof response !== "object") {
        throw new ApiError(500, "AI Plan Adjustment response is not a valid JSON object.");
    }

    if (response.status !== "pending") {
        errors.push("Status must be 'pending'.");
    }

    if (typeof response.summary !== "string" || response.summary.trim() === "") {
        errors.push("Missing or invalid 'summary' string.");
    }

    // Validate Workout Changes
    if (!Array.isArray(response.workoutChanges)) {
        errors.push("Missing or invalid 'workoutChanges' array.");
    } else {
        const seenExercises = new Set();
        response.workoutChanges.forEach((change, index) => {
            if (!change || typeof change !== "object") {
                errors.push(`workoutChanges at index ${index} is not an object.`);
                return;
            }

            const exercise = typeof change.exercise === "string" ? change.exercise.trim() : "";
            const changeType = typeof change.changeType === "string" ? change.changeType.trim() : "";
            const reason = typeof change.reason === "string" ? change.reason.trim() : "";

            if (!exercise) {
                errors.push(`workoutChanges at index ${index} is missing or has an invalid 'exercise'.`);
            } else {
                const normalizedEx = exercise.toLowerCase();
                if (seenExercises.has(normalizedEx)) {
                    errors.push(`workoutChanges contains duplicate modification for exercise: '${exercise}'.`);
                }
                seenExercises.add(normalizedEx);
            }

            if (!changeType) {
                errors.push(`workoutChanges at index ${index} is missing or has an invalid 'changeType'.`);
            }

            if (!reason) {
                errors.push(`workoutChanges at index ${index} has an empty reason.`);
            }

            if (change.currentValue === undefined) {
                errors.push(`workoutChanges at index ${index} is missing 'currentValue'.`);
            }

            if (change.suggestedValue === undefined) {
                errors.push(`workoutChanges at index ${index} is missing 'suggestedValue'.`);
            }

            // Reject if currentValue == suggestedValue
            if (change.currentValue !== undefined && change.suggestedValue !== undefined && String(change.currentValue) === String(change.suggestedValue)) {
                errors.push(`workoutChanges at index ${index} has currentValue equal to suggestedValue ('${change.currentValue}').`);
            }

            // Validate numeric values for sets/weight changes
            if (changeType.includes("weight") || changeType.includes("sets")) {
                if (isNaN(Number(change.currentValue)) || isNaN(Number(change.suggestedValue))) {
                    errors.push(`workoutChanges at index ${index} contains malformed numeric values for sets/weight.`);
                }
            }

            // Normalize
            change.exercise = exercise;
            change.changeType = changeType;
            change.reason = reason;
        });
    }

    // Validate Nutrition Changes
    if (!Array.isArray(response.nutritionChanges)) {
        errors.push("Missing or invalid 'nutritionChanges' array.");
    } else {
        const allowedNutritionFields = ["targetCalories", "targetProtein", "targetCarbs", "targetFats", "targetWater"];
        const seenFields = new Set();
        response.nutritionChanges.forEach((change, index) => {
            if (!change || typeof change !== "object") {
                errors.push("nutritionChanges at index " + index + " is not an object.");
                return;
            }

            const field = typeof change.field === "string" ? change.field.trim() : "";
            const reason = typeof change.reason === "string" ? change.reason.trim() : "";

            if (!field) {
                errors.push(`nutritionChanges at index ${index} is missing or has an invalid 'field'.`);
            } else {
                if (!allowedNutritionFields.includes(field)) {
                    errors.push(`nutritionChanges at index ${index} has an invalid field '${field}'. Allowed fields: ${allowedNutritionFields.join(", ")}`);
                }
                if (seenFields.has(field)) {
                    errors.push(`nutritionChanges contains duplicate modification for field: '${field}'.`);
                }
                seenFields.add(field);
            }

            if (!reason) {
                errors.push(`nutritionChanges at index ${index} has an empty reason.`);
            }

            if (change.currentValue === undefined) {
                errors.push(`nutritionChanges at index ${index} is missing 'currentValue'.`);
            }

            if (change.suggestedValue === undefined) {
                errors.push(`nutritionChanges at index ${index} is missing 'suggestedValue'.`);
            }

            // Reject if currentValue == suggestedValue
            if (change.currentValue !== undefined && change.suggestedValue !== undefined && String(change.currentValue) === String(change.suggestedValue)) {
                errors.push(`nutritionChanges at index ${index} has currentValue equal to suggestedValue ('${change.currentValue}').`);
            }

            // Validate numeric values
            if (isNaN(Number(change.currentValue)) || isNaN(Number(change.suggestedValue))) {
                errors.push(`nutritionChanges at index ${index} contains malformed numeric values.`);
            }

            // Normalize
            change.field = field;
            change.reason = reason;
        });
    }

    if (errors.length > 0) {
        throw new ApiError(500, `AI Plan Adjustment Validation Failed: ${errors.join(" ")}`);
    }

    return response;
};
