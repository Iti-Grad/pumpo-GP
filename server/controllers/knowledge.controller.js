import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { KnowledgeService } from "../services/knowledge.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * @description Add a new knowledge item (with PDF upload)
 * @route POST /api/v1/knowledge
 * @access Private (Coach/Admin)
 */
const addKnowledge = asyncHandler(async (req, res) => {
    const { title, category } = req.body;
    const file = req.file;

    if (!file) {
        throw new ApiError(400, "Please upload a PDF file");
    }

    // 1. Upload to Supabase
    const fileUrl = await KnowledgeService.uploadFileToSupabase(file);

    try {
        // 2. Save to MongoDB
        const item = await KnowledgeService.addKnowledge({
            coachId: req.user._id,
            title,
            fileUrl,
            category
        });

        return res.status(201).json(
            new ApiResponse(201, item, "Knowledge item added successfully")
        );
    } catch (error) {
        // Rollback: Delete file from Supabase if DB save fails
        await KnowledgeService.deleteFileFromSupabase(fileUrl);
        throw error;
    }
});

/**
 * @description Get knowledge items (filtered by coach if needed)
 * @route GET /api/v1/knowledge
 * @access Private
 */
const getKnowledgeItems = asyncHandler(async (req, res) => {
    let filter = {};
    
    // Customers see knowledge from THEIR coach
    if (req.user.role === "Customer") {
        const customerCoachId = req.user.profile?.coachId;
        if (!customerCoachId) {
            return res.status(200).json(new ApiResponse(200, [], "Knowledge items retrieved successfully"));
        }
        filter = { coachId: customerCoachId };
    } else if (req.user.role === "Coach") {
        filter = { coachId: req.user._id };
    }

    // Optional category filter
    if (req.query.category) {
        filter.category = req.query.category;
    }

    const items = await KnowledgeService.getKnowledgeItems(filter);
    return res.status(200).json(
        new ApiResponse(200, items, "Knowledge items retrieved successfully")
    );
});

/**
 * @description Get a specific knowledge item by ID
 * @route GET /api/v1/knowledge/:id
 * @access Private
 */
const getKnowledgeById = asyncHandler(async (req, res) => {
    const item = await KnowledgeService.getKnowledgeById(req.params.id);

    // Authorization check
    const customerCoachId = req.user.profile?.coachId;
    if (req.user.role === "Customer" && (!customerCoachId || item.coachId.toString() !== customerCoachId.toString())) {
        throw new ApiError(403, "Unauthorized to view this item");
    }
    if (req.user.role === "Coach" && item.coachId.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorized to view this item");
    }

    return res.status(200).json(
        new ApiResponse(200, item, "Knowledge item retrieved successfully")
    );
});

/**
 * @description Update a knowledge item (title/category)
 * @route PATCH /api/v1/knowledge/:id
 * @access Private (Coach/Admin)
 */
const updateKnowledge = asyncHandler(async (req, res) => {
    const { title, category } = req.body;
    
    // We only allow updating metadata for now. 
    // If a new file is needed, the user should delete and re-upload.
    const item = await KnowledgeService.updateKnowledge(req.params.id, req.user._id, {
        title,
        category
    });

    return res.status(200).json(
        new ApiResponse(200, item, "Knowledge item updated successfully")
    );
});

/**
 * @description Delete a knowledge item
 * @route DELETE /api/v1/knowledge/:id
 * @access Private (Coach/Admin)
 */
const deleteKnowledge = asyncHandler(async (req, res) => {
    await KnowledgeService.deleteKnowledge(req.params.id, req.user._id);
    
    return res.status(200).json(
        new ApiResponse(200, {}, "Knowledge item deleted successfully")
    );
});

export {
    addKnowledge,
    getKnowledgeItems,
    getKnowledgeById,
    updateKnowledge,
    deleteKnowledge
};
