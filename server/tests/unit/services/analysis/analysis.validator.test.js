import { describe, it, expect } from "vitest";
import { validateAnalysisResponse } from "../../../../services/analysis/analysis.validator.js";

const valid = () => ({
    summary: "Good week",
    overallScore: 75,
    strengths: ["consistency"],
    weaknesses: ["sleep"],
    riskLevel: "Low",
});

describe("validateAnalysisResponse", () => {
    it("accepts a valid response and normalizes riskLevel to lowercase", () => {
        const result = validateAnalysisResponse(valid());
        expect(result.riskLevel).toBe("low");
    });

    it("throws 500 for non-object responses", () => {
        expect(() => validateAnalysisResponse(null)).toThrowError(expect.objectContaining({ statusCode: 500 }));
        expect(() => validateAnalysisResponse("text")).toThrowError(expect.objectContaining({ statusCode: 500 }));
    });

    it.each([
        ["empty summary", { summary: "  " }],
        ["missing summary", { summary: undefined }],
        ["out-of-range score", { overallScore: 150 }],
        ["non-numeric score", { overallScore: "80" }],
        ["non-array strengths", { strengths: "strong" }],
        ["non-string strengths entries", { strengths: [1] }],
        ["non-array weaknesses", { weaknesses: null }],
        ["invalid riskLevel", { riskLevel: "critical" }],
        ["missing riskLevel", { riskLevel: undefined }],
    ])("rejects a response with %s", (_label, override) => {
        expect(() => validateAnalysisResponse({ ...valid(), ...override })).toThrowError(
            expect.objectContaining({ statusCode: 500, message: expect.stringContaining("Validation Failed") })
        );
    });

    it("collects multiple errors into one message", () => {
        try {
            validateAnalysisResponse({ ...valid(), summary: "", overallScore: -1 });
            throw new Error("should have thrown");
        } catch (err) {
            expect(err.message).toContain("summary");
            expect(err.message).toContain("overallScore");
        }
    });
});
