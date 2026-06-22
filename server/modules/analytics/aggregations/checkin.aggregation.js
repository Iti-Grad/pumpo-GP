import mongoose from "mongoose";
import { CheckIn } from "../../../models/CheckIn.model.js";

/**
 * @description Aggregates check-in records to analyze qualitative trends
 * @param {string|mongoose.Types.ObjectId} userId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @returns {Promise<Object>} Aggregated check-in metrics
 */
export const generateCheckInMetrics = async (userId, startDate, endDate) => {
    const results = await CheckIn.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                weekStartDate: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }
        },
        { $sort: { weekStartDate: -1 } },
        {
            $group: {
                _id: null,
                totalSubmissions: { $sum: 1 },
                averageEnergyLevel: { $avg: "$energyLevel" },
                moodTrends: { $push: "$mood" },
                checkInNotes: {
                    $push: {
                        date: "$weekStartDate",
                        text: "$notes"
                    }
                }
            }
        }
    ]);

    if (results.length === 0) {
        return {
            totalSubmissions: 0,
            averageEnergyLevel: 0,
            moodTrends: [],
            checkInNotes: []
        };
    }

    const metrics = results[0];
    delete metrics._id;
    
    // Round energy level
    metrics.averageEnergyLevel = Math.round(metrics.averageEnergyLevel * 10) / 10;
    
    return metrics;
};
