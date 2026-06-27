import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

class StorageService {
    /**
     * @description Upload file to a specific Supabase Storage bucket
     * @param {string} bucketName - Name of the bucket (e.g. "avatars", "pdf-library")
     * @param {object} file - Multer file object
     * @param {string[]} allowedMimeTypes - Array of allowed mime types
     * @returns {Promise<string>} - Public URL of the uploaded file
     */
    static async uploadFile(bucketName, file, allowedMimeTypes = []) {
        if (!file) {
            throw new ApiError(400, "No file provided for upload");
        }

        // Validate MIME type if allowed list is provided
        if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(file.mimetype)) {
            throw new ApiError(400, `Invalid file type. Allowed types: ${allowedMimeTypes.join(", ")}`);
        }

        // 1. Clean file name: remove any weird characters or spaces
        const cleanName = file.originalname
            .replace(/[^a-zA-Z0-9.]/g, '_')
            .replace(/\s+/g, '_');

        const fileName = `${Date.now()}-${cleanName}`;

        // 2. Upload to Supabase Storage
        const { data, error } = await supabase.storage
            .from(bucketName)
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
                upsert: true
            });

        if (error) {
            console.error(`--- Supabase Upload Error for Bucket ${bucketName} ---`);
            console.error("Message:", error.message);
            const errorMsg = error.message || "Unknown Supabase Error";
            const errorCode = error.code || error.statusCode || "No Code";
            throw new ApiError(500, `Supabase Error: ${errorMsg} (Code: ${errorCode})`);
        }

        // 3. Obtain and return the public URL
        const { data: { publicUrl } } = supabase.storage
            .from(bucketName)
            .getPublicUrl(fileName);

        return publicUrl;
    }

    /**
     * @description Delete file from a specific Supabase Storage bucket
     * @param {string} bucketName - Name of the bucket
     * @param {string} fileUrl - Public URL of the file to delete
     */
    static async deleteFile(bucketName, fileUrl) {
        if (!fileUrl) return;

        try {
            // Extract the relative path (fileName) from the public URL
            // The URL format is: https://xxxxx.supabase.co/storage/v1/object/public/<bucketName>/<fileName>
            const pathParts = fileUrl.split(`/${bucketName}/`);
            const fileName = pathParts.length > 1 ? pathParts[1] : fileUrl.split("/").pop();

            const { error } = await supabase.storage
                .from(bucketName)
                .remove([fileName]);

            if (error) {
                console.error(`⚠️ Supabase Deletion Error for ${fileName} in bucket ${bucketName}:`, error.message);
            }
        } catch (err) {
            console.error("⚠️ Error parsing or deleting file from Supabase:", err.message);
        }
    }
}

export { StorageService };
