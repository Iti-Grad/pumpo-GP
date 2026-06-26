class ContextValidatorService {

    static validate(context) {
        const errors = [];

        // 1. Workout validation
        if (!context.workoutMetrics) {
            errors.push("Missing workoutMetrics");
        } else {
            const ps = context.workoutMetrics.plannedSessions;
            if (!ps || typeof ps !== "object") {
                errors.push("plannedSessions must be a metadata object");
            } else {
                if (ps.value !== null && typeof ps.value !== "number") {
                    errors.push("plannedSessions value must be a number or null");
                }
                if (typeof ps.source !== "string" || !["plan", "missing"].includes(ps.source)) {
                    errors.push("plannedSessions source must be 'plan' or 'missing'");
                }
            }

            if (context.workoutMetrics.completedSessions !== null && typeof context.workoutMetrics.completedSessions !== "number") {
                errors.push("completedSessions must be a number or null");
            }
        }

        // 2. Nutrition validation
        if (!context.nutritionMetrics) {
            errors.push("Missing nutritionMetrics");
        } else {
            const tc = context.nutritionMetrics.targetCalories;
            if (!tc || typeof tc !== "object") {
                errors.push("targetCalories must be a metadata object");
            } else {
                if (tc.value !== null && typeof tc.value !== "number") {
                    errors.push("targetCalories value must be a number or null");
                }
                if (typeof tc.source !== "string" || !["plan", "missing"].includes(tc.source)) {
                    errors.push("targetCalories source must be 'plan' or 'missing'");
                }
            }

            const otherMacros = ["targetProtein", "targetCarbs", "targetFat"];
            otherMacros.forEach(field => {
                const val = context.nutritionMetrics[field];
                if (val !== null && typeof val !== "number") {
                    errors.push(`nutritionMetrics.${field} must be a number or null`);
                }
            });
        }

        // 3. Body metrics validation
        if (!context.bodyMetrics) {
            errors.push("Missing bodyMetrics");
        } else {
            const fg = context.bodyMetrics.fitnessGoal;
            if (fg !== null && typeof fg !== "string") {
                errors.push("fitnessGoal in bodyMetrics must be a string or null");
            }

            const wd = context.bodyMetrics.weightDeltaKg;
            if (!wd || typeof wd !== "object") {
                errors.push("weightDeltaKg must be a metadata object");
            } else {
                if (wd.value !== null && typeof wd.value !== "number") {
                    errors.push("weightDeltaKg value must be a number or null");
                }
                if (typeof wd.source !== "string" || !["logs", "missing"].includes(wd.source)) {
                    errors.push("weightDeltaKg source must be 'logs' or 'missing'");
                }
            }

            if (context.bodyMetrics.startingWeightKg !== null && typeof context.bodyMetrics.startingWeightKg !== "number") {
                errors.push("startingWeightKg must be a number or null");
            }
            if (context.bodyMetrics.endingWeightKg !== null && typeof context.bodyMetrics.endingWeightKg !== "number") {
                errors.push("endingWeightKg must be a number or null");
            }
        }

        // 4. Logging consistency validation
        if (!context.loggingConsistency) {
            errors.push("Missing loggingConsistency");
        } else {
            const lc = context.loggingConsistency;

            if (lc.daysInPeriod !== null && typeof lc.daysInPeriod !== "number") {
                errors.push("daysInPeriod invalid");
            }
            if (lc.nutritionLoggedDays !== null && typeof lc.nutritionLoggedDays !== "number") {
                errors.push("nutritionLoggedDays invalid");
            }
            if (lc.workoutLoggedDays !== null && typeof lc.workoutLoggedDays !== "number") {
                errors.push("workoutLoggedDays invalid");
            }
        }

        // 5. Active Plan and Adherence Validation
        if (context.activePlan !== null && typeof context.activePlan !== "object") {
            errors.push("activePlan must be an object or null");
        }

        if (context.adherenceMetrics) {
            const am = context.adherenceMetrics;
            if (am.workoutAdherence !== null && typeof am.workoutAdherence !== "number") {
                errors.push("workoutAdherence must be a number or null");
            }
            if (am.nutritionAdherence !== null && typeof am.nutritionAdherence !== "number") {
                errors.push("nutritionAdherence must be a number or null");
            }
            if (am.overallAdherence !== null && typeof am.overallAdherence !== "number") {
                errors.push("overallAdherence must be a number or null");
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

export { ContextValidatorService };