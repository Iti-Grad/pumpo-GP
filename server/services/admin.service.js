import mongoose from "mongoose";
import { User } from "../models/User.model.js";
import Payment from "../models/Payment.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { ApiError } from "../utils/ApiError.js";

class AdminService {
    /**
     * @description Dashboard summary stats + recent activity
     */
    static async getSummary() {
        const [
            totalUsers,
            totalCoaches,
            totalCustomers,
            totalRevenue,
            recentPayments,
            recentUsers
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "Coach" }),
            User.countDocuments({ role: "Customer" }),
            Payment.aggregate([
                { $match: { status: "completed" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            Payment.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("userId", "fullName email")
                .lean(),
            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select("fullName email role createdAt")
                .lean()
        ]);

        return {
            stats: {
                totalUsers,
                totalCoaches,
                totalCustomers,
                totalRevenue: totalRevenue[0]?.total || 0
            },
            recentActivity: {
                payments: recentPayments,
                users: recentUsers
            }
        };
    }

    /**
     * @description Paginated list of all users with optional filters
     */
    static async getAllUsers({ page = 1, limit = 10, role, search }) {
        const filter = {};
        if (role) filter.role = role;
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        return await User.paginate(filter, {
            page,
            limit,
            select: "+isDeleted -password -refreshToken",
            sort: "-createdAt",
            populate: { path: "coachId", select: "fullName email" }
        });
    }

    /**
     * @description Single user detail view
     */
    static async getUserById(userId) {
        const user = await User.findById(userId)
            .select("+isDeleted -password -refreshToken")
            .populate("coachId", "fullName email username")
            .lean();

        if (!user) throw new ApiError(404, "User not found");
        return user;
    }

    /**
     * @description Update user status (soft delete, restrict, unrestrict)
     */
    static async updateUserStatus(userId, { isDeleted, isRestricted, restrictionReason }) {
        const user = await User.findById(userId).select("+isDeleted");
        if (!user) throw new ApiError(404, "User not found");

        if (isDeleted !== undefined) user.isDeleted = isDeleted;
        if (isRestricted !== undefined) user.isRestricted = isRestricted;
        if (restrictionReason !== undefined) user.restrictionReason = restrictionReason;

        await user.save();
        return user;
    }

    /**
     * @description Paginated list of all payments with optional status filter
     */
    static async getAllPayments({ page = 1, limit = 10, status }) {
        const filter = status ? { status } : {};

        const [payments, total] = await Promise.all([
            Payment.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(Number(limit))
                .populate("userId", "fullName email")
                .populate("coachId", "fullName email")
                .lean(),
            Payment.countDocuments(filter)
        ]);

        return {
            payments,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                pages: Math.ceil(total / limit)
            }
        };
    }

    /**
     * @description Paginated list of all coaches with client count and revenue
     */
    static async getAllCoaches({ page = 1, limit = 10, search }) {
        const filter = { role: "Coach" };
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        const { docs: coaches, ...pagination } = await User.paginate(filter, {
            page,
            limit,
            select: "+isDeleted -password -refreshToken",
            sort: "-createdAt"
        });

        const coachIds = coaches.map(c => c._id);

        const [clientCounts, revenueTotals] = await Promise.all([
            User.aggregate([
                { $match: { coachId: { $in: coachIds }, role: "Customer" } },
                { $group: { _id: "$coachId", count: { $sum: 1 } } }
            ]),
            Payment.aggregate([
                { $match: { coachId: { $in: coachIds }, status: "completed" } },
                { $group: { _id: "$coachId", total: { $sum: "$amount" } } }
            ])
        ]);

        const clientCountMap = Object.fromEntries(clientCounts.map(r => [r._id.toString(), r.count]));
        const revenueMap = Object.fromEntries(revenueTotals.map(r => [r._id.toString(), r.total]));

        const enriched = coaches.map(coach => ({
            ...coach.toObject(),
            clientCount: clientCountMap[coach._id.toString()] || 0,
            totalRevenue: revenueMap[coach._id.toString()] || 0
        }));

        return { docs: enriched, ...pagination };
    }

    /**
     * @description Full coach profile with stats
     */
    static async getCoachById(coachId) {
        const coach = await User.findOne({ _id: coachId, role: "Coach" })
            .select("+isDeleted -password -refreshToken")
            .lean();

        if (!coach) throw new ApiError(404, "Coach not found");

        const coachObjectId = new mongoose.Types.ObjectId(coachId);

        const [clientCount, revenueResult, avgAdherence] = await Promise.all([
            User.countDocuments({ coachId, role: "Customer" }),
            Payment.aggregate([
                { $match: { coachId: coachObjectId, status: "completed" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            AdherenceScore.aggregate([
                { $match: { coachId: coachObjectId } },
                {
                    $group: {
                        _id: null,
                        avgWorkout: { $avg: "$workoutAdherence" },
                        avgNutrition: { $avg: "$nutritionAdherence" }
                    }
                }
            ])
        ]);

        const totalRevenue = revenueResult[0]?.total || 0;
        const averageAdherence = avgAdherence.length > 0
            ? parseFloat(((avgAdherence[0].avgWorkout + avgAdherence[0].avgNutrition) / 2).toFixed(2))
            : 0;

        return { ...coach, clientCount, totalRevenue, averageAdherence };
    }

    /**
     * @description Update coach status (restrict/unrestrict/soft delete)
     */
    static async updateCoachStatus(coachId, { isDeleted, isRestricted, restrictionReason }) {
        const coach = await User.findOne({ _id: coachId, role: "Coach" }).select("+isDeleted");
        if (!coach) throw new ApiError(404, "Coach not found");

        if (isDeleted !== undefined) coach.isDeleted = isDeleted;
        if (isRestricted !== undefined) coach.isRestricted = isRestricted;
        if (restrictionReason !== undefined) coach.restrictionReason = restrictionReason;

        await coach.save();
        return coach;
    }

    /**
     * @description Revenue over time, grouped by day/week/month
     */
    static async getRevenueStats(period = "monthly") {
        let groupFormat;
        switch (period) {
            case "daily":   groupFormat = "%Y-%m-%d"; break;
            case "weekly":  groupFormat = "%Y-W%U";   break;
            case "monthly":
            default:        groupFormat = "%Y-%m";    break;
        }

        const stats = await Payment.aggregate([
            { $match: { status: "completed" } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$createdAt" } },
                    revenue: { $sum: "$amount" },
                    transactions: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        return stats.map(s => ({
            period: s._id,
            revenue: s.revenue,
            transactions: s.transactions
        }));
    }

    /**
     * @description User registration growth over time, grouped by day/week/month
     */
    static async getUserGrowthStats(period = "monthly") {
        let groupFormat;
        switch (period) {
            case "daily":   groupFormat = "%Y-%m-%d"; break;
            case "weekly":  groupFormat = "%Y-W%U";   break;
            case "monthly":
            default:        groupFormat = "%Y-%m";    break;
        }

        const stats = await User.aggregate([
            {
                $group: {
                    _id: {
                        period: { $dateToString: { format: groupFormat, date: "$createdAt" } },
                        role: "$role"
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.period": 1 } }
        ]);

        // Pivot by period
        const periodMap = {};
        for (const s of stats) {
            const p = s._id.period;
            if (!periodMap[p]) periodMap[p] = { period: p, Customer: 0, Coach: 0, Admin: 0 };
            periodMap[p][s._id.role] = s.count;
        }

        return Object.values(periodMap).map(p => ({
            period: p.period,
            customers: p.Customer,
            coaches: p.Coach,
            total: p.Customer + p.Coach + p.Admin
        }));
    }
}

export { AdminService };
