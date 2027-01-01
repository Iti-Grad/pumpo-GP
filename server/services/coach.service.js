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
import { AuthService } from "./auth.service.js";
import { CLIENT_STATES, ClientService } from "./client.service.js";
import { escapeRegex } from "../utils/escapeRegex.js";

class CoachService {
    static async getCoachName(coachId) {
        const coach = await User.findById(coachId).populate("profile");
        return coach?.profile?.fullName || coach?.username || "Coach";
    }

    /**
     * @description The coach's clients: everyone who signed up, in every state
     * @param {string} [filters.status] - waiting, active, expired or blocked; all when empty
     */
    static async getMyCustomers({ search, status, page = 1, limit = 10 }) {
        const query = { role: "Customer", isDeleted: { $ne: true } };

        if (status === "blocked") {
            query.isRestricted = true;
        } else if (status) {
            Object.assign(query, { isRestricted: false }, await ClientService.filterByState(status));
        }

        if (search) {
            const pattern = { $regex: escapeRegex(search), $options: "i" };
            const matchingProfiles = await Profile.find({
                $or: [{ fullName: pattern }, { phoneNumber: pattern }]
            }).select("userId").lean();
            query.$or = [
                { _id: { $in: matchingProfiles.map(p => p.userId) } },
                { email: pattern },
                { username: pattern }
            ];
        }

        const result = await User.paginate(query, {
            page,
            limit,
            populate: { path: "profile", select: "fullName phoneNumber avatar addresses" },
            sort: { createdAt: -1, _id: -1 }
        });
        const subscriptions = await ClientService.getSubscriptions(result.docs.map(c => c._id));
        result.docs = result.docs.map(client => ({
            ...client.toJSON(),
            subscription: subscriptions.get(client._id.toString())
        }));
        return result;
    }

    /**
     * @description Number of clients in each state, for the tabs of the client list
     */
    static async getClientCounts() {
        const open = { role: "Customer", isDeleted: { $ne: true }, isRestricted: false };
        const counts = await Promise.all(CLIENT_STATES.map(async (state) => [
            state,
            await User.countDocuments({ ...open, ...await ClientService.filterByState(state) })
        ]));
        const blocked = await User.countDocuments({ ...open, isRestricted: true });
        return { ...Object.fromEntries(counts), blocked };
    }

    /**
     * @description Get detailed profile of a customer
     */
    static async getCustomerDetails(customerId) {
        const customer = await User.findOne({ _id: customerId, role: "Customer" }).populate("profile");
        if (!customer) throw new ApiError(404, "Client not found");
        return { ...customer.toJSON(), subscription: await ClientService.getSubscription(customerId) };
    }

    /**
     * @description Block a client from logging in, or let them in again. Their subscription is not changed.
     */
    static async setClientBlocked(customerId, { blocked, reason }) {
        const customer = await User.findOne({ _id: customerId, role: "Customer" });
        if (!customer) throw new ApiError(404, "Client not found");

        customer.isRestricted = blocked;
        customer.restrictionReason = blocked ? reason || "Blocked by the coach" : undefined;
        if (blocked) await AuthService.signOutEverywhere(customer);
        else await customer.save({ validateBeforeSave: false });

        return await this.getCustomerDetails(customerId);
    }

    /**
     * @description Update a customer's fitness profile
     */
    static async updateCustomerProfile(customerId, coachId, updateData) {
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

        return await this.getCustomerDetails(customerId);
    }

    /**
     * @description Fetch workout and nutrition logs for a specific customer
     */
    static async getCustomerLogs(customerId, { type, page = 1, limit = 10 }) {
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

        await ClientService.assertClient(userId);

        const adherenceScore = Math.round((workoutAdherence + nutritionAdherence) / 2);

        const score = await AdherenceScore.findOneAndUpdate(
            { userId, weekStartDate },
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

        const clientCounts = await CoachService.getClientCounts();

        // 1. Clients who signed up in the last 7 days
        const newCustomersLast7Days = await User.countDocuments({
            role: "Customer",
            isDeleted: { $ne: true },
            createdAt: { $gte: sevenDaysAgo }
        });

        // 2. Active clients with no workout in the last 3 days
        const activeClients = await User.find({
            _id: { $in: await ClientService.getActiveClientIds() },
            isRestricted: false,
            isDeleted: { $ne: true }
        }).distinct("_id");
        const trainedRecently = await WorkoutLog.distinct("userId", {
            userId: { $in: activeClients },
            date: { $gte: threeDaysAgo }
        });
        const inactiveCustomers = activeClients.length - trainedRecently.length;

        // 3. Pending Logs (Internal Metric)
        const pendingWorkouts = await WorkoutLog.countDocuments({
            status: "pending"
        });

        const pendingNutrition = await NutritionLog.countDocuments({
            status: "pending"
        });

        // 4. Revenue & Plan Metrics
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

        // 5. Average Adherence Rate (Overall across all customers)
        const adherenceStats = await AdherenceScore.aggregate([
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

        // 6. Unread Notifications Count
        const unreadNotificationsCount = await Notification.countDocuments({
            recipientId: coachObjectId,
            isRead: false
        });

        return {
            totalCustomers: clientCounts.active,
            clientCounts,
            newCustomersLast7Days,
            inactiveCustomers,
            pendingLogs: pendingWorkouts + pendingNutrition,
            totalRevenue,
            revenueChangePercentage,
            activePlansCount,
            averageAdherence,
            unreadNotificationsCount
        };
    }

    /**
     * @description Specialized analytics route for Appsmith Charts
     */
    static async getCustomerProgress(customerId, period = "weekly") {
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

        const profilePopulate = { path: "userId", select: "username", populate: { path: "profile", select: "fullName" } };

        const [workouts, nutrition, payments] = await Promise.all([
            WorkoutLog.find().sort("-createdAt").limit(limit).populate(profilePopulate).lean(),
            NutritionLog.find().sort("-createdAt").limit(limit).populate(profilePopulate).lean(),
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
            .populate("userId", "fullName email")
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
