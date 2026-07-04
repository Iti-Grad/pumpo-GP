import { ApiError } from "../../utils/ApiError.js";

/**
 * @description Validates the JSON response from Langflow for the Recommendation workflow.
 * @param {Object} response - Parsed JSON object from Langflow
 * @returns {Object} The validated response
 * @throws {ApiError} If validation fails
 */
export const validateRecommendationsResponse = (response) => {
    const errors = [];

    if (!response || typeof response !== "object") {
        throw new ApiError(500, "AI Recommendations response is not a valid JSON object.");
    }

    if (!Array.isArray(response.recommendations)) {
        throw new ApiError(500, "AI Recommendations Validation Failed: 'recommendations' field is missing or not an array.");
    }

    const recs = response.recommendations;

    if (recs.length < 3 || recs.length > 6) {
        errors.push(`Expected between 3 and 6 recommendations, but got ${recs.length}.`);
    }

    const allowedCategories = ["workout", "nutrition", "recovery", "hydration", "lifestyle", "progress"];
    const allowedPriorities = ["high", "medium", "low"];
    const seenTitles = new Set();

    recs.forEach((rec, index) => {
        if (!rec || typeof rec !== "object") {
            errors.push(`Recommendation at index ${index} is not an object.`);
            return;
        }

        const category = typeof rec.category === "string" ? rec.category.trim().toLowerCase() : "";
        const title = typeof rec.title === "string" ? rec.title.trim() : "";
        const reason = typeof rec.reason === "string" ? rec.reason.trim() : "";
        const action = typeof rec.action === "string" ? rec.action.trim() : "";
        const priority = typeof rec.priority === "string" ? rec.priority.trim().toLowerCase() : "";

        // Verify fields are not empty
        if (!category) {
            errors.push(`Recommendation at index ${index} is missing or has an invalid 'category'.`);
        } else if (!allowedCategories.includes(category)) {
            errors.push(`Recommendation at index ${index} has an invalid category '${category}'. Expected one of: ${allowedCategories.join(", ")}`);
        }

        if (!title) {
            errors.push(`Recommendation at index ${index} is missing or has an invalid 'title'.`);
        } else {
            const normalizedTitle = title.toLowerCase();
            if (seenTitles.has(normalizedTitle)) {
                errors.push(`Recommendation at index ${index} has a duplicate title: '${title}'.`);
            }
            seenTitles.add(normalizedTitle);
        }

        if (!reason) {
            errors.push(`Recommendation at index ${index} is missing or has an invalid 'reason'.`);
        }

        if (!action) {
            errors.push(`Recommendation at index ${index} is missing or has an invalid 'action'.`);
        }

        if (!priority) {
            errors.push(`Recommendation at index ${index} is missing or has an invalid 'priority'.`);
        } else if (!allowedPriorities.includes(priority)) {
            errors.push(`Recommendation at index ${index} has an invalid priority '${priority}'. Expected one of: ${allowedPriorities.join(", ")}`);
        }

        // Normalize verified values
        rec.category = category;
        rec.title = title;
        rec.reason = reason;
        rec.action = action;
        rec.priority = priority;
    });

    if (errors.length > 0) {
        throw new ApiError(500, `AI Recommendations Validation Failed: ${errors.join(" ")}`);
    }

    return response;
};
