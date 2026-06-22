import mongoose from "mongoose";
import { WorkoutLog } from "../../models/WorkoutLog.model.js";

/**
 * @description Aggregates workout logs to calculate completion volume and statistics
 * @param {string|mongoose.Types.ObjectId} userId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @returns {Promise<Object>} Aggregated workout metrics
 */
export const generateWorkoutMetrics = async (userId, startDate, endDate) => {
    const results = await WorkoutLog.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                date: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }
        },
        // Unwind exercises array to process individual sets/reps/weight
        {
            $unwind: {
                path: "$exercises",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $group: {
                _id: "$_id",
                sessionDate: { $first: "$date" },
                exercisesCount: {
                    $sum: { $cond: [{ $ifNull: ["$exercises", false] }, 1, 0] }
                },
                sessionSets: { $sum: { $ifNull: ["$exercises.sets", 0] } },
                sessionReps: { $sum: { $ifNull: ["$exercises.reps", 0] } },
                sessionVolume: {
                    $sum: {
                        $multiply: [
                            { $ifNull: ["$exercises.sets", 0] },
                            { $ifNull: ["$exercises.reps", 0] },
                            { $ifNull: ["$exercises.weight", 0] }
                        ]
                    }
                }
            }
        },
        {
            $group: {
                _id: null,
                completedSessions: { $sum: 1 },
                totalVolumeKg: { $sum: "$sessionVolume" },
                totalSets: { $sum: "$sessionSets" },
                totalReps: { $sum: "$sessionReps" },
                averageVolumePerSession: { $avg: "$sessionVolume" },
                sessionDates: { $push: "$sessionDate" }
            }
        }
    ]);

    if (results.length === 0) {
        return {
            completedSessions: null,
            totalVolumeKg: null,
            totalSets: null,
            totalReps: null,
            averageVolumePerSession: null,
            sessionDates: []
        };
    }

    const metrics = results[0];
    delete metrics._id;
    return metrics;
};
