import { KnowledgeBase } from "../models/RAG.model.js";
import { ApiError } from "../utils/ApiError.js";
import { StorageService } from "./storage.service.js";

class KnowledgeService {
    static BUCKET_NAME = "pdf-library";

    /**
     * @description Upload file to Supabase Bucket
     */
    static async uploadFileToSupabase(file) {
        return await StorageService.uploadFile(this.BUCKET_NAME, file, ["application/pdf"]);
    }

    /**
     * @description Delete file from Supabase Bucket
     */
    static async deleteFileFromSupabase(fileUrl) {
        await StorageService.deleteFile(this.BUCKET_NAME, fileUrl);
    }


    static async addKnowledge(data) {
        return await KnowledgeBase.create(data);
    }

    static async getKnowledgeItems(filter = {}) {
        return await KnowledgeBase.find(filter).sort("-createdAt").lean();
    }

    static async getKnowledgeById(id) {
        const item = await KnowledgeBase.findById(id).lean();
        if (!item) throw new ApiError(404, "Knowledge item not found");
        return item;
    }

    static async updateKnowledge(id, coachId, updateData) {
        const item = await KnowledgeBase.findOneAndUpdate(
            { _id: id, coachId },
            { $set: updateData },
            { new: true, runValidators: true }
        );
        if (!item) throw new ApiError(404, "Knowledge item not found or unauthorized");
        return item;
    }

    static async deleteKnowledge(id, coachId) {
        const item = await KnowledgeBase.findOneAndDelete({ _id: id, coachId });
        if (!item) throw new ApiError(404, "Knowledge item not found or unauthorized");

        // Cleanup file from storage
        await KnowledgeService.deleteFileFromSupabase(item.fileUrl);

        return item;
    }
}

export { KnowledgeService };
