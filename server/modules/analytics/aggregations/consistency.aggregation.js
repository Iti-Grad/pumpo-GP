import mongoose from "mongoose";
import { WorkoutLog } from "../../../models/WorkoutLog.model.js";
import { NutritionLog } from "../../../models/NutritionLog.model.js";

/**
 * @description Calculates logging consistency over a target range
 * @param {string|mongoose.Types.ObjectId} userId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @returns {Promise<Object>} Days in period and actual logged days
 */
export const generateLoggingConsistency = async (userId, startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate total days in the period range
    const diffTime = Math.abs(end - start);
    const daysInPeriod = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    
    const [workoutDays, nutritionDays] = await Promise.all([
        WorkoutLog.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    date: { $gte: start, $lte: end }
                }
            },
            {
                $project: {
                    dateStr: { $dateToString: { format: "%Y-%m-%d", date: "$date" } }
                }
            },
            {
                $group: {
                    _id: "$dateStr"
                }
            },
            {
                $count: "uniqueDays"
            }
        ]),
        NutritionLog.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    date: { $gte: start, $lte: end }
                }
            },
            {
                $project: {
                    dateStr: { $dateToString: { format: "%Y-%m-%d", date: "$date" } }
                }
            },
            {
                $group: {
                    _id: "$dateStr"
                }
            },
            {
                $count: "uniqueDays"
            }
        ])
    ]);
    
    return {
        daysInPeriod,
        nutritionLoggedDays: nutritionDays[0]?.uniqueDays || 0,
        workoutLoggedDays: workoutDays[0]?.uniqueDays || 0
    };
};
