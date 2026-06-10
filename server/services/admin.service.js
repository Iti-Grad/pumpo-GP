import mongoose from "mongoose";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import Payment from "../models/Payment.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { ApiError } from "../utils/ApiError.js";

// Fetch profiles keyed by userId string
async function profileMapByUserIds(userIds) {
    const profiles = await Profile.find({ userId: { $in: userIds } })
        .select("userId fullName phoneNumber avatar coachId")
        .lean();
    return Object.fromEntries(profiles.map(p => [p.userId.toString(), p]));
}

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
                .populate("userId", "email username")
                .lean(),
            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select("email role createdAt username")
                .lean()
        ]);

        // Collect all user IDs that need fullName resolution
        const paymentUserIds = recentPayments.map(p => p.userId?._id).filter(Boolean);
        const recentUserIds = recentUsers.map(u => u._id);
        const allIds = [...paymentUserIds, ...recentUserIds];

        const profileMap = await profileMapByUserIds(allIds);

        const enrichedPayments = recentPayments.map(p => ({
            ...p,
            userId: p.userId
                ? { ...p.userId, fullName: profileMap[p.userId._id?.toString()]?.fullName || null }
                : null
        }));

        const enrichedUsers = recentUsers.map(u => ({
            ...u,
            fullName: profileMap[u._id.toString()]?.fullName || null
        }));

        return {
            stats: {
                totalUsers,
                totalCoaches,
                totalCustomers,
                totalRevenue: totalRevenue[0]?.total || 0
            },
            recentActivity: {
                payments: enrichedPayments,
                users: enrichedUsers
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
            // fullName lives in Profile — find matching userIds first
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId").lean();
            const matchingUserIds = matchingProfiles.map(p => p.userId);

            filter.$or = [
                { _id: { $in: matchingUserIds } },
                { email: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        const result = await User.paginate(filter, {
            page,
            limit,
            select: "+isDeleted -password -refreshToken",
            sort: "-createdAt"
        });

        // Attach profile data to each user doc
        const userIds = result.docs.map(u => u._id);
        const profiles = await Profile.find({ userId: { $in: userIds } })
            .select("userId fullName phoneNumber avatar coachId addresses age weight height gender medicalConditions goals")
            .populate("coachId", "email username")
            .lean();
        const profileMap = Object.fromEntries(profiles.map(p => [p.userId.toString(), p]));

        // Resolve fullNames for coaches referenced inside profiles
        const coachUserIds = profiles.map(p => p.coachId?._id).filter(Boolean);
        const coachProfileMap = await profileMapByUserIds(coachUserIds);

        result.docs = result.docs.map(u => {
            const profile = profileMap[u._id.toString()] || {};
            const coachRef = profile.coachId;
            const coachWithName = coachRef
                ? { ...coachRef, fullName: coachProfileMap[coachRef._id?.toString()]?.fullName || null }
                : null;

            return {
                ...u.toObject(),
                fullName: profile.fullName || null,
                phoneNumber: profile.phoneNumber || null,
                avatar: profile.avatar || null,
                coachId: coachWithName,
                addresses: profile.addresses || [],
                age: profile.age ?? null,
                weight: profile.weight ?? null,
                height: profile.height ?? null,
                gender: profile.gender || null,
                medicalConditions: profile.medicalConditions || null,
                goals: profile.goals || null
            };
        });

        return result;
    }

    /**
     * @description Single user detail view
     */
    static async getUserById(userId) {
        const [user, profile] = await Promise.all([
            User.findById(userId)
                .select("+isDeleted -password -refreshToken")
                .lean(),
            Profile.findOne({ userId })
                .populate("coachId", "email username")
                .lean()
        ]);

        if (!user) throw new ApiError(404, "User not found");

        // Resolve coach's fullName
        let coachData = null;
        if (profile?.coachId) {
            const coachProfile = await Profile.findOne({ userId: profile.coachId._id })
                .select("fullName")
                .lean();
            coachData = { ...profile.coachId, fullName: coachProfile?.fullName || null };
        }

        return {
            ...user,
            fullName: profile?.fullName || null,
            phoneNumber: profile?.phoneNumber || null,
            avatar: profile?.avatar || null,
            coachId: coachData,
            addresses: profile?.addresses || [],
            age: profile?.age ?? null,
            weight: profile?.weight ?? null,
            height: profile?.height ?? null,
            gender: profile?.gender || null,
            medicalConditions: profile?.medicalConditions || null,
            goals: profile?.goals || null
        };
    }

    /**
     * @description Permanently delete a user and their profile
     */
    static async deleteUser(userId) {
        const user = await User.findById(userId).select("+isDeleted");
        if (!user) throw new ApiError(404, "User not found");

        await Promise.all([
            User.findByIdAndDelete(userId),
            Profile.findOneAndDelete({ userId })
        ]);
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
                .populate("userId", "email username")
                .populate("coachId", "email username")
                .lean(),
            Payment.countDocuments(filter)
        ]);

        // Resolve fullNames for both userId and coachId references
        const allRefIds = [
            ...payments.map(p => p.userId?._id).filter(Boolean),
            ...payments.map(p => p.coachId?._id).filter(Boolean)
        ];
        const profileMap = await profileMapByUserIds(allRefIds);

        const enrichedPayments = payments.map(p => ({
            ...p,
            userId: p.userId
                ? { ...p.userId, fullName: profileMap[p.userId._id?.toString()]?.fullName || null }
                : null,
            coachId: p.coachId
                ? { ...p.coachId, fullName: profileMap[p.coachId._id?.toString()]?.fullName || null }
                : null
        }));

        return {
            payments: enrichedPayments,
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
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId").lean();
            const matchingUserIds = matchingProfiles.map(p => p.userId);

            filter.$or = [
                { _id: { $in: matchingUserIds } },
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

        const [coachProfiles, clientCounts, revenueTotals] = await Promise.all([
            Profile.find({ userId: { $in: coachIds } })
                .select("userId fullName phoneNumber avatar")
                .lean(),
            // coachId now lives in Profile, not User
            Profile.aggregate([
                { $match: { coachId: { $in: coachIds } } },
                { $group: { _id: "$coachId", count: { $sum: 1 } } }
            ]),
            Payment.aggregate([
                { $match: { coachId: { $in: coachIds }, status: "completed" } },
                { $group: { _id: "$coachId", total: { $sum: "$amount" } } }
            ])
        ]);

        const coachProfileMap = Object.fromEntries(coachProfiles.map(p => [p.userId.toString(), p]));
        const clientCountMap = Object.fromEntries(clientCounts.map(r => [r._id.toString(), r.count]));
        const revenueMap = Object.fromEntries(revenueTotals.map(r => [r._id.toString(), r.total]));

        const enriched = coaches.map(coach => {
            const profile = coachProfileMap[coach._id.toString()] || {};
            return {
                ...coach.toObject(),
                fullName: profile.fullName || null,
                phoneNumber: profile.phoneNumber || null,
                avatar: profile.avatar || null,
                clientCount: clientCountMap[coach._id.toString()] || 0,
                totalRevenue: revenueMap[coach._id.toString()] || 0
            };
        });

        return { docs: enriched, ...pagination };
    }

    /**
     * @description Full coach profile with stats
     */
    static async getCoachById(coachId) {
        const coachObjectId = new mongoose.Types.ObjectId(String(coachId));

        const [coach, coachProfile, clientCount, revenueResult, avgAdherence] = await Promise.all([
            User.findOne({ _id: coachId, role: "Coach" })
                .select("+isDeleted -password -refreshToken")
                .lean(),
            Profile.findOne({ userId: coachId }).lean(),
            // coachId now lives in Profile
            Profile.countDocuments({ coachId: coachObjectId }),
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

        if (!coach) throw new ApiError(404, "Coach not found");

        const totalRevenue = revenueResult[0]?.total || 0;
        const averageAdherence = avgAdherence.length > 0
            ? parseFloat(((avgAdherence[0].avgWorkout + avgAdherence[0].avgNutrition) / 2).toFixed(2))
            : 0;

        return {
            ...coach,
            fullName: coachProfile?.fullName || null,
            phoneNumber: coachProfile?.phoneNumber || null,
            avatar: coachProfile?.avatar || null,
            clientCount,
            totalRevenue,
            averageAdherence
        };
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
