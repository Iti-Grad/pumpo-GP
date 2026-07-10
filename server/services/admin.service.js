import mongoose from "mongoose";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import Payment from "../models/Payment.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { Post } from "../models/Post.model.js";
import { Comment } from "../models/Comment.model.js";
import { Connection } from "../models/Connection.model.js";
import { Notification } from "../models/Notification.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { KnowledgeBase } from "../models/RAG.model.js";
import { ApiError } from "../utils/ApiError.js";
import { NotificationService } from "./notification.service.js";
import { disconnectUser } from "../config/socket.js";
import { Subscription } from "../models/Subscription.model.js";
import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";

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
            recentPaymentsDocs,
            recentUsersDocs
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
                .populate({ path: "userId", select: "email username", populate: { path: "profile" } })
                .lean(),
            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select("email role createdAt")
                .populate("profile")
                .lean()
        ]);

        const recentPayments = recentPaymentsDocs.map(p => {
            if (p.userId) {
                p.userId.fullName = p.userId.profile?.fullName || p.userId.username;
            }
            return p;
        });

        const recentUsers = recentUsersDocs.map(u => ({
            ...u,
            fullName: u.profile?.fullName || u.username
        }));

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
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId");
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
            sort: "-createdAt",
            populate: { path: "profile" }
        });

        const coachIds = result.docs.map(u => u.profile?.coachId).filter(Boolean);
        const coaches = await User.find({ _id: { $in: coachIds } }).populate("profile").lean();

        result.docs = result.docs.map(user => {
            const userObj = user.toObject({ virtuals: true });
            const coach = coaches.find(c => c._id.toString() === userObj.profile?.coachId?.toString());
            userObj.coachId = coach ? {
                _id: coach._id,
                fullName: coach.profile?.fullName || coach.username,
                email: coach.email
            } : null;
            userObj.fullName = userObj.profile?.fullName || userObj.username;
            userObj.phoneNumber = userObj.profile?.phoneNumber;
            userObj.avatar = userObj.profile?.avatar;
            userObj.addresses = userObj.profile?.addresses || [];
            return userObj;
        });

        return result;
    }

    /**
     * @description Single user detail view
     */
    static async getUserById(userId) {
        const user = await User.findById(userId)
            .select("+isDeleted -password -refreshToken")
            .populate("profile")
            .lean();

        if (!user) throw new ApiError(404, "User not found");

        user.fullName = user.profile?.fullName || user.username;
        user.phoneNumber = user.profile?.phoneNumber;
        user.avatar = user.profile?.avatar;
        user.addresses = user.profile?.addresses || [];

        if (user.profile?.coachId) {
            const coach = await User.findById(user.profile.coachId)
                .select("email username")
                .populate("profile")
                .lean();
            if (coach) {
                user.coachId = {
                    _id: coach._id,
                    fullName: coach.profile?.fullName || coach.username,
                    email: coach.email,
                    username: coach.username
                };
            }
        }

        return user;
    }

    /**
     * @description Update user status (soft delete, restrict, unrestrict)
     */
    static async updateUserStatus(userId, { isDeleted, isRestricted, restrictionReason }, adminId) {
        const user = await User.findById(userId).select("+isDeleted");
        if (!user) throw new ApiError(404, "User not found");

        const wasRestricted = user.isRestricted;
        const wasDeleted = user.isDeleted;

        if (isDeleted !== undefined) user.isDeleted = isDeleted;
        if (isRestricted !== undefined) user.isRestricted = isRestricted;
        if (restrictionReason !== undefined) user.restrictionReason = restrictionReason;

        await user.save();

        if (user.isRestricted && !wasRestricted) {
            if (adminId) {
                await NotificationService.sendNotification(
                    userId,
                    adminId,
                    'USER_RESTRICTED',
                    'Account Restricted',
                    `Your account has been restricted by an administrator. Reason: ${restrictionReason || "Violation of Terms"}`
                ).catch(err => console.error("Admin user restriction notification failed:", err.message));
            }
            disconnectUser(userId);
        } else if (user.isDeleted && !wasDeleted) {
            if (adminId) {
                await NotificationService.sendNotification(
                    userId,
                    adminId,
                    'USER_DEACTIVATED',
                    'Account Deactivated',
                    'Your account has been deactivated by an administrator.'
                ).catch(err => console.error("Admin user deactivation notification failed:", err.message));
            }
            disconnectUser(userId);
        }

        return user;
    }

    /**
     * @description Permanently erase a user and their owned data (irreversible).
     * Requires the caller to echo back the user's exact username as a confirmation
     * gate, in addition to whatever confirmation the frontend already collected.
     * Only cleans up data this user *owns* (their own posts/logs/payments/profile) —
     * references where this user is merely someone else's coach (e.g. a customer's
     * WorkoutPlan.coachId) are left as an orphaned reference rather than deleting
     * another user's data.
     */
    static async hardDeleteUser(userId, confirm, adminId) {
        const user = await User.findById(userId);
        if (!user) throw new ApiError(404, "User not found");

        if (confirm !== user.username) {
            throw new ApiError(400, "Confirmation text does not match this user's username");
        }
        if (user.role === "Admin") {
            throw new ApiError(403, "Admin accounts cannot be hard-deleted");
        }
        if (adminId && userId.toString() === adminId.toString()) {
            throw new ApiError(403, "You cannot hard-delete your own account");
        }

        const uid = new mongoose.Types.ObjectId(userId);

        await Promise.all([
            Profile.deleteOne({ userId: uid }),
            Payment.deleteMany({ userId: uid }),
            Post.deleteMany({ userId: uid }),
            Comment.deleteMany({ userId: uid }),
            Post.updateMany({ likes: uid }, { $pull: { likes: uid } }),
            Connection.deleteMany({ $or: [{ requesterId: uid }, { receiverId: uid }] }),
            Notification.deleteMany({ $or: [{ recipientId: uid }, { senderId: uid }] }),
            CheckIn.deleteMany({ userId: uid }),
            NutritionLog.deleteMany({ userId: uid }),
            NutritionPlan.deleteMany({ customerId: uid }),
            ProgressPhoto.deleteMany({ userId: uid }),
            WorkoutLog.deleteMany({ userId: uid }),
            WorkoutPlan.deleteMany({ customerId: uid }),
            AdherenceScore.deleteMany({ userId: uid }),
            AIAnalysis.deleteMany({ userId: uid }),
            KnowledgeBase.deleteMany({ coachId: uid }),
        ]);

        await User.deleteOne({ _id: uid });
        disconnectUser(userId);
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
                .populate({ path: "userId", select: "email username", populate: { path: "profile" } })
                .populate({ path: "coachId", select: "email username", populate: { path: "profile" } })
                .lean(),
            Payment.countDocuments(filter)
        ]);

        payments.forEach(p => {
            if (p.userId) {
                p.userId.fullName = p.userId.profile?.fullName || p.userId.username;
            }
            if (p.coachId) {
                p.coachId.fullName = p.coachId.profile?.fullName || p.coachId.username;
            }
        });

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
     * @description Single payment by id, fully resolved for the admin detail view.
     * Admins can view any payment — no ownership restriction.
     */
    static async getPaymentById(paymentId) {
        const payment = await Payment.findById(paymentId)
            .populate({ path: "userId", select: "email username", populate: { path: "profile" } })
            .populate({ path: "coachId", select: "email username", populate: { path: "profile" } })
            .populate("subscriptionId")
            .lean();

        if (!payment) throw new ApiError(404, "Payment not found");

        if (payment.userId) {
            payment.userId.fullName = payment.userId.profile?.fullName || payment.userId.username;
        }
        if (payment.coachId) {
            payment.coachId.fullName = payment.coachId.profile?.fullName || payment.coachId.username;
        }

        return payment;
    }

    /**
     * @description Paginated list of all coaches with client count and revenue
     */
    static async getAllCoaches({ page = 1, limit = 10, search }) {
        const filter = { role: "Coach" };
        if (search) {
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId");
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
            sort: "-createdAt",
            populate: { path: "profile" }
        });

        const coachIds = coaches.map(c => c._id);

        const [clientCounts, revenueTotals] = await Promise.all([
            Profile.aggregate([
                { $match: { coachId: { $in: coachIds } } },
                { $group: { _id: "$coachId", count: { $sum: 1 } } }
            ]),
            Payment.aggregate([
                { $match: { coachId: { $in: coachIds }, status: "completed" } },
                { $group: { _id: "$coachId", total: { $sum: "$amount" } } }
            ])
        ]);

        const clientCountMap = Object.fromEntries(clientCounts.map(r => [r._id.toString(), r.count]));
        const revenueMap = Object.fromEntries(revenueTotals.map(r => [r._id.toString(), r.total]));

        const enriched = coaches.map(coach => {
            const coachObj = coach.toObject({ virtuals: true });
            return {
                ...coachObj,
                fullName: coachObj.profile?.fullName || coachObj.username,
                clientCount: clientCountMap[coachObj._id.toString()] || 0,
                totalRevenue: revenueMap[coachObj._id.toString()] || 0
            };
        });

        return { docs: enriched, ...pagination };
    }

    /**
     * @description Full coach profile with stats
     */
    static async getCoachById(coachId) {
        const coach = await User.findOne({ _id: coachId, role: "Coach" })
            .select("+isDeleted -password -refreshToken")
            .populate("profile")
            .lean();

        if (!coach) throw new ApiError(404, "Coach not found");

        const coachObjectId = new mongoose.Types.ObjectId(coachId);

        const [clientCount, revenueResult, avgAdherence] = await Promise.all([
            Profile.countDocuments({ coachId }),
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

        coach.fullName = coach.profile?.fullName || coach.username;

        return { ...coach, clientCount, totalRevenue, averageAdherence };
    }

    /**
     * @description Update coach status (restrict/unrestrict/soft delete)
     */
    static async updateCoachStatus(coachId, { isDeleted, isRestricted, restrictionReason }, adminId) {
        const coach = await User.findOne({ _id: coachId, role: "Coach" }).select("+isDeleted");
        if (!coach) throw new ApiError(404, "Coach not found");

        const wasRestricted = coach.isRestricted;
        const wasDeleted = coach.isDeleted;

        if (isDeleted !== undefined) coach.isDeleted = isDeleted;
        if (isRestricted !== undefined) coach.isRestricted = isRestricted;
        if (restrictionReason !== undefined) coach.restrictionReason = restrictionReason;

        await coach.save();

        if (coach.isRestricted && !wasRestricted) {
            if (adminId) {
                await NotificationService.sendNotification(
                    coachId,
                    adminId,
                    'USER_RESTRICTED',
                    'Account Restricted',
                    `Your account has been restricted by an administrator. Reason: ${restrictionReason || "Violation of Terms"}`
                ).catch(err => console.error("Admin coach restriction notification failed:", err.message));
            }
            disconnectUser(coachId);
        } else if (coach.isDeleted && !wasDeleted) {
            if (adminId) {
                await NotificationService.sendNotification(
                    coachId,
                    adminId,
                    'USER_DEACTIVATED',
                    'Account Deactivated',
                    'Your account has been deactivated by an administrator.'
                ).catch(err => console.error("Admin coach deactivation notification failed:", err.message));
            }
            disconnectUser(coachId);
        }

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

    /**
     * @description Manually link a Customer to a Coach with a Subscription
     */
    static async manualAssignSubscription({ customerId, coachId, packageId, durationDays = 30 }) {
        const customer = await User.findById(customerId);
        if (!customer) throw new ApiError(404, "Customer not found");

        const coach = await User.findOne({ _id: coachId, role: "Coach" });
        if (!coach) throw new ApiError(404, "Coach not found");

        // Check if there is an active subscription package
        let pkg = null;
        if (packageId) {
            pkg = await SubscriptionPackage.findById(packageId);
            if (!pkg) throw new ApiError(404, "Subscription package not found");
        }

        // Deactivate old active subscriptions
        await Subscription.updateMany(
            { customerId, status: "active" },
            { $set: { status: "expired" } }
        );

        const now = new Date();
        const days = pkg ? pkg.durationDays : durationDays;
        const sub = await Subscription.create({
            customerId,
            coachId,
            packageId: packageId || new mongoose.Types.ObjectId(), // Fallback if no package
            startDate: now,
            endDate: new Date(now.getTime() + days * 24 * 60 * 60 * 1000),
            status: "active"
        });

        // Link in Profile
        await Profile.findOneAndUpdate(
            { userId: customerId },
            { 
                $set: { 
                    coachId,
                    subscriptionStatus: "active",
                    subscriptionPlan: pkg ? pkg.title : "Manual / Free Coaching"
                } 
            },
            { upsert: true }
        );

        // Notify both parties
        await NotificationService.sendNotification(
            customerId,
            coachId,
            'COACH_ASSIGNED',
            'Coach Assigned (Override)',
            `Admin has manually assigned you to Coach ${coach.fullName || coach.username}.`,
            { coachId }
        ).catch(err => console.error("Manual assign notification to client failed:", err.message));

        await NotificationService.sendNotification(
            coachId,
            customerId,
            'CLIENT_ASSIGNED',
            'Client Assigned (Override)',
            `Admin has manually assigned client ${customer.fullName || customer.username} to you.`,
            { customerId }
        ).catch(err => console.error("Manual assign notification to coach failed:", err.message));

        return sub;
    }

    /**
     * @description Transfer an active Customer subscription to a different Coach
     */
    static async transferSubscription(customerId, newCoachId) {
        const customer = await User.findById(customerId);
        if (!customer) throw new ApiError(404, "Customer not found");

        const newCoach = await User.findOne({ _id: newCoachId, role: "Coach" });
        if (!newCoach) throw new ApiError(404, "Target Coach not found");

        // Find active subscription
        const activeSub = await Subscription.findOne({ customerId, status: "active" });
        if (!activeSub) throw new ApiError(404, "No active subscription found for this customer");

        const oldCoachId = activeSub.coachId;
        activeSub.coachId = newCoachId;
        await activeSub.save();

        // Update profile
        await Profile.findOneAndUpdate(
            { userId: customerId },
            { $set: { coachId: newCoachId } }
        );

        // Notify old coach
        await NotificationService.sendNotification(
            oldCoachId,
            newCoachId,
            'CLIENT_UNLINKED',
            'Client Transferred',
            `Client ${customer.fullName || customer.username} has been transferred to another coach by an Admin.`,
            { customerId }
        ).catch(err => console.error("Transfer notify to old coach failed:", err.message));

        // Notify new coach
        await NotificationService.sendNotification(
            newCoachId,
            customerId,
            'CLIENT_ASSIGNED',
            'Client Assigned (Transfer)',
            `Client ${customer.fullName || customer.username} has been transferred to you by an Admin.`,
            { customerId }
        ).catch(err => console.error("Transfer notify to new coach failed:", err.message));

        // Notify customer
        await NotificationService.sendNotification(
            customerId,
            newCoachId,
            'COACH_ASSIGNED',
            'Coach Transferred',
            `You have been transferred to Coach ${newCoach.fullName || newCoach.username} by an Admin.`,
            { coachId: newCoachId }
        ).catch(err => console.error("Transfer notify to client failed:", err.message));

        return activeSub;
    }

    /**
     * @description Cancel and deactivate a Customer's subscription
     */
    static async cancelSubscription(customerId) {
        const customer = await User.findById(customerId);
        if (!customer) throw new ApiError(404, "Customer not found");

        // Find active subscription
        const activeSub = await Subscription.findOne({ customerId, status: "active" });
        if (!activeSub) throw new ApiError(404, "No active subscription found for this customer");

        const coachId = activeSub.coachId;
        activeSub.status = "cancelled";
        activeSub.endDate = new Date();
        await activeSub.save();

        // Unlink coach in Profile
        await Profile.findOneAndUpdate(
            { userId: customerId },
            { 
                $set: { subscriptionStatus: "cancelled" },
                $unset: { coachId: 1 } 
            }
        );

        // Notify coach
        await NotificationService.sendNotification(
            coachId,
            customerId,
            'CLIENT_UNLINKED',
            'Subscription Terminated',
            `Client ${customer.fullName || customer.username}'s subscription was terminated by an Admin.`,
            { customerId }
        ).catch(err => console.error("Cancel notify to coach failed:", err.message));

        // Notify customer
        await NotificationService.sendNotification(
            customerId,
            coachId,
            'COACH_UNLINKED',
            'Subscription Terminated',
            `Your coaching subscription was terminated by an Admin.`,
            { coachId }
        ).catch(err => console.error("Cancel notify to client failed:", err.message));

        return activeSub;
    }

    /**
     * @description Paginated list of AI-generated check-in analyses, with an optional
     * risk-level filter and customer name/email/username search
     */
    static async getAllAnalyses({ page = 1, limit = 10, riskLevel, search }) {
        const filter = {};
        if (riskLevel) filter.riskLevel = riskLevel;

        if (search) {
            const matchingProfiles = await Profile.find({
                fullName: { $regex: search, $options: "i" }
            }).select("userId");
            const matchingUsers = await User.find({
                $or: [
                    { email: { $regex: search, $options: "i" } },
                    { username: { $regex: search, $options: "i" } }
                ]
            }).select("_id");

            const ids = [
                ...matchingProfiles.map(p => p.userId.toString()),
                ...matchingUsers.map(u => u._id.toString())
            ];
            filter.userId = { $in: [...new Set(ids)] };
        }

        const result = await AIAnalysis.paginate(filter, {
            page,
            limit,
            sort: "-generatedAt",
            lean: true
        });

        const userIds = result.docs.map(a => a.userId);
        const users = await User.find({ _id: { $in: userIds } }).populate("profile").lean();
        const userMap = Object.fromEntries(users.map(u => [u._id.toString(), u]));

        result.docs = result.docs.map(analysis => {
            const user = userMap[analysis.userId.toString()];
            return {
                ...analysis,
                customer: user ? {
                    _id: user._id,
                    fullName: user.profile?.fullName || user.username,
                    email: user.email
                } : null
            };
        });

        return result;
    }

    /**
     * @description Full detail of a single AI-generated analysis
     */
    static async getAnalysisById(analysisId) {
        const analysis = await AIAnalysis.findById(analysisId).lean();
        if (!analysis) throw new ApiError(404, "Analysis not found");

        const user = await User.findById(analysis.userId).populate("profile").lean();
        analysis.customer = user ? {
            _id: user._id,
            fullName: user.profile?.fullName || user.username,
            email: user.email
        } : null;

        return analysis;
    }

    /**
     * @description Aggregate stats for the admin analytics dashboard —
     * total analyses generated, average adherence, and risk-level breakdown
     */
    static async getAnalysisStats() {
        const [totalAnalyses, avgResult, riskCounts] = await Promise.all([
            AIAnalysis.countDocuments(),
            AIAnalysis.aggregate([
                { $group: { _id: null, avgAdherence: { $avg: "$adherenceScore" } } }
            ]),
            AIAnalysis.aggregate([
                { $group: { _id: "$riskLevel", count: { $sum: 1 } } }
            ])
        ]);

        const riskBreakdown = { low: 0, medium: 0, high: 0 };
        riskCounts.forEach(r => {
            if (r._id in riskBreakdown) riskBreakdown[r._id] = r.count;
        });

        return {
            totalAnalyses,
            averageAdherence: avgResult[0]?.avgAdherence
                ? parseFloat(avgResult[0].avgAdherence.toFixed(1))
                : 0,
            riskBreakdown
        };
    }
}

export { AdminService };
