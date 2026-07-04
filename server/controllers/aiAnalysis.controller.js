import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AnalysisService } from "../services/analysis/analysis.service.js";

/**
 * @description Fetch AI analysis for a specific check-in ID
 * @route GET /api/v1/checkin/:id/analysis
 * @access Private
 */
const getAnalysisByCheckinId = asyncHandler(async (req, res) => {
    const { id } = req.params; // checkInId
    const analysis = await AnalysisService.getAnalysisByCheckinId(id);
    return res.status(200).json(
        new ApiResponse(200, analysis, "AI Analysis retrieved successfully")
    );
});

export {
    getAnalysisByCheckinId
};
