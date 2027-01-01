import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const LINK_SECONDS = 60 * 60;
const checkedBuckets = new Set();

/** Creates the bucket the first time. A public one is refused: anybody with a link could open its files. */
const requirePrivateBucket = async (bucket) => {
    if (checkedBuckets.has(bucket)) return;
    const { data } = await supabase.storage.getBucket(bucket);
    if (data?.public) {
        console.error(`The storage bucket "${bucket}" is public. Make it private in Supabase.`);
        throw new ApiError(500, "Photo storage is not set up correctly");
    }
    if (!data) {
        const { error } = await supabase.storage.createBucket(bucket, { public: false });
        if (error && !/exists/i.test(error.message)) {
            console.error(`Could not open or create the bucket "${bucket}":`, error.message);
            throw new ApiError(502, "Photo storage is not available now");
        }
    }
    checkedBuckets.add(bucket);
};

class StorageService {
    /** Saves a file that only signed links can open. */
    static async uploadPrivate(bucket, path, file) {
        await requirePrivateBucket(bucket);
        const { error } = await supabase.storage.from(bucket).upload(path, file.buffer, { contentType: file.mimetype });
        if (error) {
            console.error("Private upload failed:", error.message);
            throw new ApiError(502, "The photos could not be saved. Try again.");
        }
        return path;
    }

    /** Links that work for one hour, as a Map of path to link. */
    static async signLinks(bucket, paths) {
        if (!paths.length) return new Map();
        const { data, error } = await supabase.storage.from(bucket).createSignedUrls(paths, LINK_SECONDS);
        if (error) console.error("Could not create photo links:", error.message);
        return new Map(data?.map((file) => [file.path, file.signedUrl]));
    }

    /** Fails when the files are not removed, so the record is kept and can be tried again. */
    static async deletePrivate(bucket, paths) {
        if (!paths.length) return;
        const { error } = await supabase.storage.from(bucket).remove(paths);
        if (error) {
            console.error("Private delete failed:", error.message);
            throw new ApiError(502, "The photos could not be deleted. Try again.");
        }
    }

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
