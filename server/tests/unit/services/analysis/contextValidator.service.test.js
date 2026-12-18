import { describe, it, expect } from "vitest";
import { ContextValidatorService } from "../../../../services/analysis/contextValidator.service.js";

const validContext = () => ({
    workoutMetrics: {
        plannedSessions: { value: 16, source: "plan" },
        completedSessions: 12,
    },
    nutritionMetrics: {
        targetCalories: { value: 2200, source: "plan" },
        targetProtein: 170,
        targetCarbs: 250,
        targetFat: 70,
    },
    bodyMetrics: {
        fitnessGoal: "Cut",
        weightDeltaKg: { value: -1.2, source: "logs" },
        startingWeightKg: 80,
        endingWeightKg: 78.8,
    },
    loggingConsistency: {
        daysInPeriod: 30,
        nutritionLoggedDays: 25,
        workoutLoggedDays: 12,
    },
    activePlan: null,
    adherenceMetrics: {
        workoutAdherence: 75,
        nutritionAdherence: 90,
        overallAdherence: 82,
    },
});

describe("ContextValidatorService.validate", () => {
    it("accepts a fully valid context", () => {
        const result = ContextValidatorService.validate(validContext());
        expect(result).toEqual({ isValid: true, errors: [] });
    });

    it("accepts null metric values with 'missing' sources", () => {
        const ctx = validContext();
        ctx.workoutMetrics.plannedSessions = { value: null, source: "missing" };
        ctx.nutritionMetrics.targetCalories = { value: null, source: "missing" };
        ctx.bodyMetrics.weightDeltaKg = { value: null, source: "missing" };
        expect(ContextValidatorService.validate(ctx).isValid).toBe(true);
    });

    it("flags missing top-level sections", () => {
        const result = ContextValidatorService.validate({});
        expect(result.isValid).toBe(false);
        expect(result.errors).toEqual(expect.arrayContaining([
            "Missing workoutMetrics",
            "Missing nutritionMetrics",
            "Missing bodyMetrics",
            "Missing loggingConsistency",
        ]));
    });

    it("rejects plannedSessions that is not a metadata object", () => {
        const ctx = validContext();
        ctx.workoutMetrics.plannedSessions = 16;
        const result = ContextValidatorService.validate(ctx);
        expect(result.errors).toContain("plannedSessions must be a metadata object");
    });

    it("rejects invalid metadata sources", () => {
        const ctx = validContext();
        ctx.workoutMetrics.plannedSessions.source = "guess";
        ctx.bodyMetrics.weightDeltaKg.source = "plan";
        const result = ContextValidatorService.validate(ctx);
        expect(result.errors).toEqual(expect.arrayContaining([
            "plannedSessions source must be 'plan' or 'missing'",
            "weightDeltaKg source must be 'logs' or 'missing'",
        ]));
    });

    it("rejects non-numeric macro targets and adherence values", () => {
        const ctx = validContext();
        ctx.nutritionMetrics.targetProtein = "170";
        ctx.adherenceMetrics.overallAdherence = "82";
        const result = ContextValidatorService.validate(ctx);
        expect(result.errors).toEqual(expect.arrayContaining([
            "nutritionMetrics.targetProtein must be a number or null",
            "overallAdherence must be a number or null",
        ]));
    });

    it("rejects a non-object activePlan", () => {
        const ctx = validContext();
        ctx.activePlan = "plan";
        expect(ContextValidatorService.validate(ctx).errors).toContain("activePlan must be an object or null");
    });
});
