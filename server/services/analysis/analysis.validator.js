import { ApiError } from "../../utils/ApiError.js";

/**
 * @description Validates the JSON response from Langflow for the Client Analysis workflow.
 * @param {Object} response - Parsed JSON object from Langflow
 * @returns {Object} The validated response
 * @throws {ApiError} If validation fails
 */
export const validateAnalysisResponse = (response) => {
    const errors = [];

    if (!response || typeof response !== "object") {
        throw new ApiError(500, "AI Analysis response is not a valid JSON object.");
    }

    if (typeof response.summary !== "string" || response.summary.trim() === "") {
        errors.push("Missing or invalid 'summary' string.");
    }

    if (typeof response.overallScore !== "number" || response.overallScore < 0 || response.overallScore > 100) {
        errors.push("Missing or invalid 'overallScore' (must be number 0-100).");
    }

    if (!Array.isArray(response.strengths) || response.strengths.some(s => typeof s !== "string")) {
        errors.push("Missing or invalid 'strengths' array. Must be an array of strings.");
    }

    if (!Array.isArray(response.weaknesses) || response.weaknesses.some(w => typeof w !== "string")) {
        errors.push("Missing or invalid 'weaknesses' array. Must be an array of strings.");
    }

    // Normalize riskLevel to lowercase for consistency
    if (typeof response.riskLevel === "string") {
        response.riskLevel = response.riskLevel.toLowerCase().trim();
    }

    const validRisks = ["low", "medium", "high"];
    if (!validRisks.includes(response.riskLevel)) {
        errors.push(`Missing or invalid 'riskLevel'. Expected one of: ${validRisks.join(", ")}`);
    }

    if (errors.length > 0) {
        throw new ApiError(500, `AI Analysis Validation Failed: ${errors.join(" ")}`);
    }

    return response;
};
