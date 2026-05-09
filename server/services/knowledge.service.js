import { KnowledgeBase } from "../models/RAG.model.js";
import { ApiError } from "../utils/ApiError.js";
import { supabase } from "../config/supabase.js";

class KnowledgeService {
    static BUCKET_NAME = "pdf-library";

    /**
     * @description Upload file to Supabase Bucket
     */
    static async uploadFileToSupabase(file) {
        // 1. تنظيف اسم الملف تماماً من أي حروف غريبة أو مسافات
        const cleanName = file.originalname
            .replace(/[^a-zA-Z0-9.]/g, '_')
            .replace(/\s+/g, '_');

        const fileName = `${Date.now()}-${cleanName}`;

        // 2. الرفع مع معالجة دقيقة للخطأ PGRST125
        const { data, error } = await supabase.storage
            .from(this.BUCKET_NAME) 
            .upload(fileName, file.buffer, {
                contentType: 'application/pdf',
                upsert: true
            });

        if (error) {
            console.error("--- Supabase Debug Info ---");
            console.error("Message:", error.message);
            console.error("Status Code:", error.statusCode || error.status);
            console.error("Error Code:", error.code);

            // لو رجع 404 أو PGRST125 يبقى الـ Bucket مش موجود أو المسار غلط
            const errorMsg = error.message || "Unknown Supabase Error";
            const errorCode = error.code || error.statusCode || "No Code";
            throw new ApiError(500, `Supabase Error: ${errorMsg} (Code: ${errorCode})`);
        }

        // 3. الحصول على الرابط العام
        const { data: { publicUrl } } = supabase.storage
            .from(this.BUCKET_NAME)
            .getPublicUrl(fileName);

        return publicUrl;
    }
    /**
     * @description Delete file from Supabase Bucket
     */
    static async deleteFileFromSupabase(fileUrl) {
        if (!fileUrl) return;

        // Extract full path from URL (the part after the bucket name)
        const pathParts = fileUrl.split(`/${this.BUCKET_NAME}/`);
        const fileName = pathParts.length > 1 ? pathParts[1] : fileUrl.split("/").pop();

        const { error } = await supabase.storage
            .from(this.BUCKET_NAME)
            .remove([fileName]);

        if (error) {
            console.error("Supabase Deletion Error:", error);
        }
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
