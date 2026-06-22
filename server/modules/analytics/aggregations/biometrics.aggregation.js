import mongoose from "mongoose";
import { CheckIn } from "../../../models/CheckIn.model.js";

/**
 * @description Aggregates check-ins to track weight progress
 * @param {string|mongoose.Types.ObjectId} userId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 * @returns {Promise<Object>} Aggregated biometrics
 */
export const generateBodyMetrics = async (userId, startDate, endDate) => {
    const results = await CheckIn.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                weekStartDate: { $gte: new Date(startDate), $lte: new Date(endDate) }
            }
        },
        { $sort: { weekStartDate: 1 } },
        {
            $group: {
                _id: null,
                startingWeight: { $first: "$weight" },
                endingWeight: { $last: "$weight" },
                weightHistory: {
                    $push: {
                        date: "$weekStartDate",
                        weight: "$weight"
                    }
                }
            }
        }
    ]);

    if (results.length === 0) {
        // Fetch current weight from Profile as fallback if no check-ins exist
        return {
            startingWeight: 0,
            endingWeight: 0,
            weightHistory: []
        };
    }

    const biometrics = results[0];
    delete biometrics._id;
    return biometrics;
};
