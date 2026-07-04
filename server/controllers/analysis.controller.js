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
    const analysis = await AnalysisService.generateMonthlyAnalysis(customerId);

    return res.status(201).json(
        new ApiResponse(201, analysis, "Client analysis completed and saved successfully")
    );
});

export {
    generateMonthlyAnalysis
};
