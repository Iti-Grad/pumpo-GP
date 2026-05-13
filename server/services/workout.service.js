import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { User } from "../models/User.model.js";
import { Notification } from "../models/Notification.model.js";
import { ApiError } from "../utils/ApiError.js";

class WorkoutService {
    static async createWorkoutLog(data) {
        const log = await WorkoutLog.create(data);

        // Notify Coach
        const user = await User.findById(data.userId);
        if (user && user.coachId) {
            await Notification.create({
                recipientId: user.coachId,
                senderId: user._id,
                type: 'WORKOUT_COMPLETED',
                content: `${user.fullName || user.username} has submitted a new workout log.`
            });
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
