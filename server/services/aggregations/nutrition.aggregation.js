import mongoose from "mongoose";
import { NutritionLog } from "../../models/NutritionLog.model.js";

/**
 * @description Aggregates nutrition logs to calculate average calories and macronutrients
 * @param {string|mongoose.Types.ObjectId} userId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @returns {Promise<Object>} Aggregated nutrition metrics
 */
export const generateNutritionMetrics = async (userId, startDate, endDate) => {
    const results = await NutritionLog.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                date: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }
        },
        // Unwind meals to sum their macro details per day
        {
            $unwind: {
                path: "$meals",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $group: {
                _id: "$_id",
                dailyCalories: { $sum: { $ifNull: ["$meals.calories", 0] } },
                dailyProtein: { $sum: { $ifNull: ["$meals.protein", 0] } },
                dailyCarbs: { $sum: { $ifNull: ["$meals.carbs", 0] } },
                dailyFat: { $sum: { $ifNull: ["$meals.fat", 0] } }
            }
        },
        {
            $group: {
                _id: null,
                avgDailyCalories: { $avg: "$dailyCalories" },
                avgDailyProtein: { $avg: "$dailyProtein" },
                avgDailyCarbs: { $avg: "$dailyCarbs" },
                avgDailyFat: { $avg: "$dailyFat" }
            }
        }
    ]);

    if (results.length === 0) {
        return {
            avgDailyCalories: null,
            avgDailyProtein: null,
            avgDailyCarbs: null,
            avgDailyFat: null
        };
    }

    const metrics = results[0];
    delete metrics._id;

    // Round to 1 decimal place
    metrics.avgDailyCalories = Math.round(metrics.avgDailyCalories * 10) / 10;
    metrics.avgDailyProtein = Math.round(metrics.avgDailyProtein * 10) / 10;
    metrics.avgDailyCarbs = Math.round(metrics.avgDailyCarbs * 10) / 10;
    metrics.avgDailyFat = Math.round(metrics.avgDailyFat * 10) / 10;

    return metrics;
};
