import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { ApiError } from "../utils/ApiError.js";

class WorkoutService {
    static async createWorkoutLog(data) {
        return await WorkoutLog.create(data);
    }

    static async getWorkoutLogs(filter = {}, options = {}) {
        const page = parseInt(options.page) || 1;
        const limit = parseInt(options.limit) || 10;
        return await WorkoutLog.paginate(filter, { page, limit, sort: { date: -1 }, lean: true });
    }

    static async getWorkoutLogById(id) {
        const log = await WorkoutLog.findById(id).lean();
        if (!log) throw new ApiError(404, "Workout log not found");
        return log;
    }

    static async updateWorkoutLog(id, data) {
        const log = await WorkoutLog.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!log) throw new ApiError(404, "Workout log not found");
        return log;
    }

    static async deleteWorkoutLog(id) {
        const log = await WorkoutLog.findByIdAndDelete(id);
        if (!log) throw new ApiError(404, "Workout log not found");
        return log;
    }
}

export { WorkoutService };
