export const NUTRITION_TARGETS = ["targetCalories", "targetProtein", "targetCarbs", "targetFats", "targetWater"];

const number = (value) => (value === null || value === "" || typeof value === "boolean" ? NaN : Number(value));
const between = (min, max) => (value) => (number(value) >= min && number(value) <= max ? number(value) : null);

// What may change in an exercise, and the values that make sense. Anything else becomes null
const EXERCISE_FIELDS = {
    targetWeight: { pattern: /weight/i, clean: between(0, 1000) },
    sets: { pattern: /sets/i, clean: (value) => (Number.isInteger(number(value)) ? between(1, 20)(value) : null) },
    reps: { pattern: /reps/i, clean: (value) => (/^\d[\d\s–-]{0,18}$/.test(String(value).trim()) ? String(value).trim() : null) }
};

/** The exercise field that a change type such as "increase_weight" is about, or undefined. */
export const exerciseFieldOf = (changeType) => Object.keys(EXERCISE_FIELDS).find((field) => EXERCISE_FIELDS[field].pattern.test(changeType));
export const cleanExerciseValue = (field, value) => EXERCISE_FIELDS[field].clean(value);
export const cleanTarget = between(1, 20000);

const sameName = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

/**
 * @description Checks the AI's suggestion against the client's real plans. Changes that cannot be
 * applied are left out, and the current values come from the plans and not from the AI.
 */
export const checkPlanAdjustment = (answer, workoutPlan, nutritionPlan) => {
    if (typeof answer?.summary !== "string" || !answer.summary.trim()) throw new Error("no summary");
    if (!Array.isArray(answer.workoutChanges) || !Array.isArray(answer.nutritionChanges)) throw new Error("a list of changes is missing");

    const seen = new Set();
    const isNew = (key) => !seen.has(key) && seen.add(key);

    const workoutChanges = answer.workoutChanges.flatMap((change) => {
        const exercise = workoutPlan.exercises.find(({ exerciseName }) => sameName(exerciseName, change?.exercise));
        const field = exerciseFieldOf(change?.changeType);
        if (!exercise || !field || !change.reason) return [];
        const suggestedValue = cleanExerciseValue(field, change.suggestedValue);
        const currentValue = exercise[field] ?? null;
        if (suggestedValue === null || String(suggestedValue) === String(currentValue) || !isNew(`${exercise.exerciseName} ${field}`)) return [];
        return [{ exercise: exercise.exerciseName, changeType: change.changeType, currentValue, suggestedValue, reason: String(change.reason) }];
    });

    const nutritionChanges = answer.nutritionChanges.flatMap((change) => {
        const field = change?.field;
        if (!NUTRITION_TARGETS.includes(field) || !change.reason) return [];
        const suggestedValue = cleanTarget(change.suggestedValue);
        const currentValue = nutritionPlan[field] ?? null;
        if (suggestedValue === null || suggestedValue === currentValue || !isNew(field)) return [];
        return [{ field, currentValue, suggestedValue, reason: String(change.reason) }];
    });

    const proposed = answer.workoutChanges.length + answer.nutritionChanges.length;
    if (proposed && !workoutChanges.length && !nutritionChanges.length) throw new Error("none of the changes fit the client's plans");
    return { summary: answer.summary.trim(), workoutChanges, nutritionChanges };
};
