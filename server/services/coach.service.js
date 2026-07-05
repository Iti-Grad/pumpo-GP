import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { Notification } from "../models/Notification.model.js";
import Payment from "../models/Payment.model.js";
import { NotificationService } from "./notification.service.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";
import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";
import { Subscription } from "../models/Subscription.model.js";

class CoachService {
    static async getCoachName(coachId) {
        const coach = await User.findById(coachId).populate("profile");
        return coach?.profile?.fullName || coach?.username || "Coach";
    }

    /**
     * @description Fetch all customers linked to a coach with filters
     */
    static async getMyCustomers(coachId, { search, status, page = 1, limit = 10 }) {
        // 1. Get active subscriptions for this coach
        const activeSubs = await Subscription.find({
            coachId,
            status: "active",
            endDate: { $gte: new Date() }
        }).select("customerId");
        const userIds = activeSubs.map(s => s.customerId);

        // 2. Build the User query
        const query = { _id: { $in: userIds }, role: "Customer" };

        if (search) {
            // Find profiles of active clients matching the fullName search
            const matchingProfiles = await Profile.find({
                userId: { $in: userIds },
                fullName: { $regex: search, $options: "i" }
            }).select("userId");
            const matchingUserIds = matchingProfiles.map(p => p.userId);

            query.$or = [
                { _id: { $in: matchingUserIds } },
                { email: { $regex: search, $options: "i" } },
                { username: { $regex: search, $options: "i" } }
            ];
        }

        if (status === "active") {
            query.isRestricted = false;
        } else if (status === "restricted") {
            query.isRestricted = true;
        }

        return await User.paginate(query, { 
            page, 
            limit, 
            select: "-password -refreshToken", 
            populate: { path: "profile", select: "fullName phoneNumber avatar coachId addresses" },
            sort: "username" 
        });
    }

    /**
     * @description Get detailed profile of a customer
     */
    static async getCustomerDetails(customerId, coachId) {
        const activeSub = await Subscription.findOne({ customerId, coachId });
        if (!activeSub) throw new ApiError(404, "Customer not found or not assigned to you");

        const customer = await User.findById(customerId).select("-password -refreshToken").populate("profile");
        if (!customer) throw new ApiError(404, "Customer not found");
        return customer;
    }

    /**
     * @description Update a customer's fitness profile
     */
    static async updateCustomerProfile(customerId, coachId, updateData) {
        const activeSub = await Subscription.findOne({ customerId, coachId, status: "active", endDate: { $gte: new Date() } });
        if (!activeSub) throw new ApiError(404, "Customer not found or not assigned to you");

        const customerProfile = await Profile.findOneAndUpdate(
            { userId: customerId },
            {
                $set: {
                    age: updateData.age,
                    weight: updateData.weight,
                    height: updateData.height,
                    gender: updateData.gender,
                    medicalConditions: updateData.medicalConditions,
                    fitnessGoal: updateData.fitnessGoal
                }
            },
            { new: true, runValidators: true }
        );

        if (!customerProfile) throw new ApiError(404, "Customer not found");

        const coachName = await CoachService.getCoachName(coachId);

        await NotificationService.sendNotification(
            customerId,
            coachId,
            'CLIENT_PROFILE_UPDATED',
            'Fitness Profile Updated',
            `Coach ${coachName} updated your fitness profile details.`,
            { coachId }
        ).catch(err => console.error("Client profile update notification failed:", err.message));

        return await User.findById(customerId).select("-password -refreshToken").populate("profile");
    }

    /**
     * @description Unlink a customer from a coach
     */
    static async unlinkCustomer(customerId, coachId) {
        const customerProfile = await Profile.findOneAndUpdate(
            { userId: customerId, coachId },
            { $unset: { coachId: 1 } },
            { new: true }
        );

        if (!customerProfile) throw new ApiError(404, "Customer not found or not assigned to you");

        const coachName = await CoachService.getCoachName(coachId);

        await NotificationService.sendNotification(
            customerId,
            coachId,
            'CLIENT_UNLINKED',
            'Coaching Relationship Ended',
            `Coach ${coachName} has unlinked you from their roster.`,
            { coachId }
        ).catch(err => console.error("Client unlinked notification failed:", err.message));

        return await User.findById(customerId).populate("profile");
    }

    /**
     * @description Fetch workout and nutrition logs for a specific customer
     */
    static async getCustomerLogs(customerId, coachId, { type, page = 1, limit = 10 }) {
        // Verify customer belongs to coach via Subscription history
        const activeSub = await Subscription.findOne({ customerId, coachId });
        if (!activeSub) throw new ApiError(403, "Access denied to this customer's logs");

        const logs = {};

        if (!type || type === "workout") {
            logs.workouts = await WorkoutLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        if (!type || type === "nutrition") {
            logs.nutrition = await NutritionLog.paginate({ userId: customerId }, { page, limit, sort: "-date" });
        }

        return logs;
    }

    /**
     * @description Submit or update a weekly adherence score
     */
    static async submitAdherenceScore(coachId, data) {
        const { userId, checkInId, weekStartDate, workoutAdherence, nutritionAdherence, aiFeedback } = data;

        // Verify assignment via Subscription
        const activeSub = await Subscription.findOne({ customerId: userId, coachId, status: "active", endDate: { $gte: new Date() } });
        if (!activeSub) throw new ApiError(403, "Cannot score a customer not assigned to you");

        const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);

        const score = await AdherenceScore.findOneAndUpdate(
            { userId, coachId, weekStartDate },
            {
                $set: {
                    checkInId,
                    workoutAdherence,
                    nutritionAdherence,
                    adherenceScore,
                    feedback: aiFeedback
                }
            },
            { upsert: true, new: true, runValidators: true }
        );

        // Notify Customer
        await NotificationService.sendNotification(
            userId,
            coachId,
            'ADHERENCE_SCORE_SUBMITTED',
            'Adherence Score Submitted',
            'Your weekly adherence score is now available.',
            { scoreId: score._id }
        );

        return score;
    }

    /**
     * @description Get quick stats for the coach dashboard
     */
    static async getDashboardSummary(coachId) {
        const coachObjectId = new mongoose.Types.ObjectId(coachId);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

        // Fetch linked customer user IDs from active Subscriptions
        const activeSubs = await Subscription.find({
            coachId: coachObjectId,
            status: "active",
            endDate: { $gte: new Date() }
        }).select("customerId");
        const linkedCustomerIds = activeSubs.map(s => s.customerId);

        // 1. Total Customers
        const totalCustomers = await User.countDocuments({ _id: { $in: linkedCustomerIds }, role: "Customer" });

        // 2. New Customers (Last 7 Days)
        const newCustomersLast7Days = await User.countDocuments({
            _id: { $in: linkedCustomerIds },
            role: "Customer",
            createdAt: { $gte: sevenDaysAgo }
        });

        // 3. Inactive Customers (No workout in last 3 days)
        const linkedCustomers = await User.find({ _id: { $in: linkedCustomerIds }, role: "Customer" }).select("_id");

        const activeWorkoutUserIds = await WorkoutLog.distinct("userId", {
            userId: { $in: linkedCustomerIds },
            date: { $gte: threeDaysAgo }
        });

        const inactiveCustomers = linkedCustomerIds.length - activeWorkoutUserIds.length;

        // 4. Pending Logs (Internal Metric)
        const pendingWorkouts = await WorkoutLog.countDocuments({
            userId: { $in: linkedCustomerIds },
            status: "pending"
        });

        const pendingNutrition = await NutritionLog.countDocuments({
            userId: { $in: linkedCustomerIds },
            status: "pending"
        });

        // 5. Revenue & Plan Metrics
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const paymentStats = await Payment.aggregate([
            { $match: { coachId: coachObjectId, status: "completed" } },
            {
                $facet: {
                    totalRevenue: [
                        { $group: { _id: null, total: { $sum: "$amount" } } }
                    ],
                    growthMetrics: [
                        { $match: { createdAt: { $gte: sixtyDaysAgo } } },
                        {
                            $group: {
                                _id: null,
                                currentPeriodRevenue: {
                                    $sum: { $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, "$amount", 0] }
                                },
                                previousPeriodRevenue: {
                                    $sum: { $cond: [{ $lt: ["$createdAt", thirtyDaysAgo] }, "$amount", 0] }
                                }
                            }
                        }
                    ],
                    activePlans: [
                        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
                        { $group: { _id: "$userId" } },
                        { $count: "count" }
                    ]
                }
            }
        ]);

        const totalRevenue = paymentStats[0].totalRevenue[0]?.total || 0;
        const currentPeriodRevenue = paymentStats[0].growthMetrics[0]?.currentPeriodRevenue || 0;
        const previousPeriodRevenue = paymentStats[0].growthMetrics[0]?.previousPeriodRevenue || 0;
        const activePlansCount = paymentStats[0].activePlans[0]?.count || 0;

        let revenueChangePercentage = 0;
        if (previousPeriodRevenue === 0) {
            revenueChangePercentage = currentPeriodRevenue > 0 ? 100 : 0;
        } else {
            revenueChangePercentage = parseFloat(
                ((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue * 100).toFixed(2)
            );
        }

        // 6. Average Adherence Rate (Overall across all customers)
        const adherenceStats = await AdherenceScore.aggregate([
            { $match: { coachId: coachObjectId } },
            {
                $group: {
                    _id: null,
                    avgWorkout: { $avg: "$workoutAdherence" },
                    avgNutrition: { $avg: "$nutritionAdherence" }
                }
            }
        ]);

        const averageAdherence = adherenceStats.length > 0
            ? parseFloat(((adherenceStats[0].avgWorkout + adherenceStats[0].avgNutrition) / 2).toFixed(2))
            : 0;

        // 7. Unread Notifications Count
        const unreadNotificationsCount = await Notification.countDocuments({
            recipientId: coachObjectId,
            isRead: false
        });

        return {
            totalCustomers,
            newCustomersLast7Days,
            inactiveCustomers: Math.max(0, inactiveCustomers),
            pendingLogs: pendingWorkouts + pendingNutrition,
            totalRevenue,
            revenueChangePercentage,
            activePlansCount,
            averageAdherence,
            unreadNotificationsCount
        };
    }

    /**
     * @description Link a customer to a coach via email
     */
    static async linkCustomer(coachId, customerEmail) {
        const customer = await User.findOne({ email: customerEmail, role: "Customer" });
        if (!customer) throw new ApiError(404, "Customer not found");
        
        // Securely update coachId in Profile
        await Profile.findOneAndUpdate(
            { userId: customer._id },
            { $set: { coachId } },
            { upsert: true }
        );

        // Notify Customer
        const coachName = await CoachService.getCoachName(coachId);
        await NotificationService.sendNotification(
            customer._id,
            coachId,
            'COACH_ASSIGNED',
            'Coach Assigned',
            `You have been assigned to Coach ${coachName}.`,
            { coachId }
        );
        
        return await User.findById(customer._id).populate("profile");
    }

    /**
     * @description Specialized analytics route for Appsmith Charts
     */
    static async getCustomerProgress(customerId, coachId, period = "weekly") {
        // Verify customer belongs to coach via Subscription history
        const activeSub = await Subscription.findOne({ customerId, coachId });
        if (!activeSub) throw new ApiError(403, "Access denied to this customer's analytics");

        const customerObjectId = new mongoose.Types.ObjectId(customerId);

        let groupFormat;
        switch (period) {
            case "daily":
                groupFormat = "%Y-%m-%d";
                break;
            case "monthly":
                groupFormat = "%Y-%m";
                break;
            case "weekly":
            default:
                groupFormat = "%Y-W%U"; // Year and Week number
                break;
        }

        const nutritionStats = await NutritionLog.aggregate([
            { $match: { userId: customerObjectId } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$date" } },
                    avgCalories: { $avg: "$totalDailyCalories" },
                    avgProtein: { $avg: "$meals.protein" },
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        const workoutStats = await WorkoutLog.aggregate([
            { $match: { userId: customerObjectId } },
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$date" } },
                    avgWeight: { $avg: "$exercises.weight" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // Merge results for Appsmith friendly output
        const labels = Array.from(new Set([...nutritionStats.map(s => s._id), ...workoutStats.map(s => s._id)])).sort();

        const mergedData = labels.map(label => {
            const n = nutritionStats.find(s => s._id === label) || {};
            const w = workoutStats.find(s => s._id === label) || {};
            return {
                label,
                avgCalories: Math.round(n.avgCalories || 0),
                avgWeight: Math.round(w.avgWeight || 0)
            };
        });

        return mergedData;
    }

    /**
     * @description Fetch recent activity (workouts, nutrition, payments) for coach's clients
     */
    static async getRecentActivity(coachId) {
        const limit = 15;

        // Find currently assigned customer IDs from active Subscriptions
        const activeSubs = await Subscription.find({
            coachId,
            status: "active",
            endDate: { $gte: new Date() }
        }).select("customerId");
        const activeCustomerIds = activeSubs.map(s => s.customerId);

        const profilePopulate = { path: "userId", select: "username", populate: { path: "profile", select: "fullName" } };

        const [workouts, nutrition, payments] = await Promise.all([
            WorkoutLog.find({ userId: { $in: activeCustomerIds } }).sort("-createdAt").limit(limit).populate(profilePopulate).lean(),
            NutritionLog.find({ userId: { $in: activeCustomerIds } }).sort("-createdAt").limit(limit).populate(profilePopulate).lean(),
            Payment.find({ coachId, status: "completed" }).sort("-createdAt").limit(limit).populate(profilePopulate).lean()
        ]);

        // Map and merge
        const activities = [
            ...workouts.map(w => ({
                clientId: w.userId?._id,
                userName: w.userId?.profile?.fullName || w.userId?.username || "Unknown Client",
                type: "workout",
                content: `Completed workout session with ${w.exercises?.length || 0} exercises.`,
                timestamp: w.createdAt,
                status: w.status
            })),
            ...nutrition.map(n => ({
                clientId: n.userId?._id,
                userName: n.userId?.profile?.fullName || n.userId?.username || "Unknown Client",
                type: "nutrition",
                content: `Logged daily macros: ${n.totalDailyCalories || 0} kcal.`,
                timestamp: n.createdAt,
                status: n.status
            })),
            ...payments.map(p => ({
                clientId: p.userId?._id,
                userName: p.userId?.profile?.fullName || p.userId?.username || "Unknown Client",
                type: "payment",
                content: `Received payment of $${p.amount}.`,
                timestamp: p.createdAt,
                status: p.status
            }))
        ];

        // Sort globally and slice
        return activities
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    /**
     * @description Create subscription package for a coach
     */
    static async createPackage(coachId, data) {
        return await SubscriptionPackage.create({
            coachId,
            title: data.title,
            description: data.description,
            price: data.price,
            durationDays: data.durationDays,
            isActive: true
        });
    }

    /**
     * @description Update subscription package
     */
    static async updatePackage(packageId, coachId, data) {
        const pkg = await SubscriptionPackage.findOneAndUpdate(
            { _id: packageId, coachId },
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!pkg) throw new ApiError(404, "Subscription package not found or unauthorized");
        return pkg;
    }

    /**
     * @description Get coach's own packages
     */
    static async getMyPackages(coachId) {
        return await SubscriptionPackage.find({ coachId }).sort("-createdAt");
    }

    /**
     * @description Get a coach's active packages publicly (for clients)
     */
    static async getCoachPackagesPublic(coachId) {
        return await SubscriptionPackage.find({ coachId, isActive: true }).sort("-createdAt");
    }

    /**
     * @description Fetch all payments received by the coach (with pagination)
     */
    static async getCoachPayments(coachId, { page = 1, limit = 10, status } = {}) {
        const skip = (page - 1) * limit;
        const query = { coachId };
        if (status) {
            query.status = status;
        }

        const totalDocs = await Payment.countDocuments(query);
        const payments = await Payment.find(query)
            .populate({
                path: "userId",
                select: "username email",
                populate: { path: "profile", select: "fullName avatar" }
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPages = Math.ceil(totalDocs / limit);

        return {
            docs: payments,
            totalDocs,
            limit,
            page,
            totalPages
        };
    }

    /**
     * @description Fetch a specific payment by ID if it belongs to this coach
     */
    static async getCoachPaymentById(coachId, paymentId) {
        const payment = await Payment.findOne({ _id: paymentId, coachId })
            .populate("userId", "fullName email")
            .populate("subscriptionId");

        if (!payment) {
            throw new ApiError(404, "Payment not found");
        }

        return payment;
    }
}

export { CoachService };
