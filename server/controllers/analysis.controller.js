import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AnalysisService } from "../services/analysis/analysis.service.js";

/**
 * @description Triggers the monthly client analysis execution pipeline
 * @route POST /api/v1/analysis/:customerId
 * @access Private
 */
const generateMonthlyAnalysis = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    // Trigger the orchestration pipeline
    const analysis = await AnalysisService.generateMonthlyAnalysis(customerId, { language: req.language });

    return res.status(201).json(
        new ApiResponse(201, analysis, "Client analysis completed and saved successfully")
    );
});

/**
 * @description Fetches the most recently generated AI analysis for a customer
 * @route GET /api/v1/analysis/:customerId/latest
 * @access Private
 */
const getLatestAnalysis = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    const analysis = await AnalysisService.getLatestAnalysisByCustomer(customerId);

    return res.status(200).json(
        new ApiResponse(200, analysis, analysis ? "Latest client analysis retrieved successfully" : "No analysis found for this customer yet")
    );
});

export {
    generateMonthlyAnalysis,
    getLatestAnalysis
};
