import { NutritionLog } from "../models/NutritionLog.model.js";
import { ApiError } from "../utils/ApiError.js";

class NutritionService {
    static async createNutritionLog(data) {
        return await NutritionLog.create(data);
    }

    static async getNutritionLogs(filter = {}, options = {}) {
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 10;
        return await NutritionLog.paginate(filter, { page, limit, sort: { date: -1 }, lean: true });
    }

    static async getNutritionLogById(id) {
        const log = await NutritionLog.findById(id).lean();
        if (!log) throw new ApiError(404, "Nutrition log not found");
        return log;
    }

    static async updateNutritionLog(id, data) {
        const log = await NutritionLog.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!log) throw new ApiError(404, "Nutrition log not found");
        return log;
    }

    static async deleteNutritionLog(id) {
        const log = await NutritionLog.findByIdAndDelete(id);
        if (!log) throw new ApiError(404, "Nutrition log not found");
        return log;
    }
}

export { NutritionService };
