import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ActivityTracker } from "../utils/ActivityTracker.js";

class WorkoutService {
    static async createWorkoutLog(data) {
        const log = await WorkoutLog.create(data);
        if (log) {
            await ActivityTracker.trackActivity(log.userId);
        }
        return log;
    }

    static async getWorkoutLogs(filter = {}) {
        return await WorkoutLog.find(filter).sort("-date").lean();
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
