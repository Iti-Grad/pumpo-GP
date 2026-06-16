import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { ApiError } from "../utils/ApiError.js";

class ProgressService {
    static async createProgressPhoto(data) {
        return await ProgressPhoto.create(data);
    }

    static async getProgressPhotos(filter = {}, options = {}) {
        const { page = 1, limit = 10 } = options;
        return await ProgressPhoto.paginate(filter, {
            page: Number(page),
            limit: Number(limit),
            sort: { date: -1 },
            lean: true
        });
    }

    static async getProgressPhotoById(id) {
        const photo = await ProgressPhoto.findById(id).lean();
        if (!photo) throw new ApiError(404, "Progress photo not found");
        return photo;
    }

    static async deleteProgressPhoto(id) {
        const photo = await ProgressPhoto.findByIdAndDelete(id);
        if (!photo) throw new ApiError(404, "Progress photo not found");
        return photo;
    }
}

export { ProgressService };
