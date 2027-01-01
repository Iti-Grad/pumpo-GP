import { randomUUID } from "node:crypto";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { ApiError } from "../utils/ApiError.js";
import { StorageService } from "./storage.service.js";

const BUCKET = process.env.SUPABASE_PROGRESS_BUCKET || "progress-photos";
const IMAGES = ["frontImage", "sideImage", "backImage"];

/** The stored files of these photos. Test data holds ordinary web addresses instead. */
const filesOf = (photos) => photos.flatMap((photo) => IMAGES.map((image) => photo[image])).filter((path) => path && !path.startsWith("http"));

/** Private photos: the database holds where each file is, and readers get links that stop working after an hour. */
const withLinks = async (photos) => {
    const links = await StorageService.signLinks(BUCKET, filesOf(photos));
    return photos.map((photo) => ({
        ...photo,
        ...Object.fromEntries(IMAGES.map((image) => [image, photo[image]?.startsWith("http") ? photo[image] : links.get(photo[image]) ?? null]))
    }));
};

class ProgressService {
    /** @param {Object} files the front, side and back image */
    static async createProgressPhoto(userId, { front, side, back }) {
        const id = randomUUID();
        const upload = (file, name) => StorageService.uploadPrivate(BUCKET, `${userId}/${id}-${name}.${file.mimetype.split("/")[1]}`, file);

        const uploads = await Promise.allSettled([upload(front, "front"), upload(side, "side"), upload(back, "back")]);
        const saved = uploads.filter((result) => result.status === "fulfilled").map((result) => result.value);
        try {
            const failed = uploads.find((result) => result.status === "rejected");
            if (failed) throw failed.reason;
            const [frontImage, sideImage, backImage] = saved;
            const photo = await ProgressPhoto.create({ userId, frontImage, sideImage, backImage });
            return (await withLinks([photo.toObject()]))[0];
        } catch (error) {
            await StorageService.deletePrivate(BUCKET, saved).catch(() => {}); // leave no half-saved photos behind
            throw error;
        }
    }

    static async getProgressPhotos(filter = {}, options = {}) {
        const { page = 1, limit = 10 } = options;
        const result = await ProgressPhoto.paginate(filter, {
            page: Number(page),
            limit: Number(limit),
            sort: { date: -1 },
            lean: true
        });
        return { ...result, docs: await withLinks(result.docs) };
    }

    static async getProgressPhotoById(id) {
        const photo = await ProgressPhoto.findById(id).lean();
        if (!photo) throw new ApiError(404, "Progress photo not found");
        return (await withLinks([photo]))[0];
    }

    static async deleteProgressPhoto(id) {
        const photo = await ProgressPhoto.findById(id).lean();
        if (!photo) throw new ApiError(404, "Progress photo not found");
        await StorageService.deletePrivate(BUCKET, filesOf([photo]));
        await ProgressPhoto.deleteOne({ _id: id });
    }

    /** Erases every photo of a client, files included. */
    static async deleteAllOf(userId) {
        const photos = await ProgressPhoto.find({ userId }).lean();
        const files = filesOf(photos);
        for (let i = 0; i < files.length; i += 1000) await StorageService.deletePrivate(BUCKET, files.slice(i, i + 1000));
        await ProgressPhoto.deleteMany({ userId });
    }
}

export { ProgressService };
