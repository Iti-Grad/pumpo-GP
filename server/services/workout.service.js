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
        // SEC-02: Allowlist permitted fields to prevent mass assignment.
        // Fields like userId and coachId must never be overwritten via a client request.
        const { date, exercises, overallNotes, status } = data;
        const allowedData = {};
        if (date !== undefined) allowedData.date = date;
        if (overallNotes !== undefined) allowedData.overallNotes = overallNotes;
        if (status !== undefined) allowedData.status = status;
        if (Array.isArray(exercises)) {
            allowedData.exercises = exercises.map((ex) => ({
                exerciseName: ex.exerciseName,
                sets: ex.sets,
                reps: ex.reps,
                weight: ex.weight,
                notes: ex.notes,
            }));
        }

        const log = await WorkoutLog.findByIdAndUpdate(
            id,
            { $set: allowedData },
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
