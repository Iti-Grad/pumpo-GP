import mongoose from "mongoose";
import Payment, { CURRENCY } from "../models/Payment.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { SubscriptionPackage } from "../models/SubscriptionPackage.model.js";
import { User } from "../models/User.model.js";
import { ClientService } from "./client.service.js";
import { NotificationService } from "./notification.service.js";
import { ApiError } from "../utils/ApiError.js";

const DAY = 24 * 60 * 60 * 1000;
const TIME_ZONE = "Africa/Cairo";
const readable = (date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE });
const clientName = { path: "userId", select: "username email", populate: { path: "profile", select: "fullName avatar" } };

/** Everything inside is saved together or not at all. It may run again if two requests collide. */
const inTransaction = async (work) => {
    try {
        return await mongoose.connection.transaction(work);
    } catch (error) {
        if (error.code === 20) { // a database that is not a replica set
            throw new ApiError(503, "The database cannot save payments safely: it must run as a replica set. See server/.env.example.");
        }
        throw error;
    }
};

const notify = (recipientId, senderId, type, title, message, metadata) =>
    NotificationService.sendNotification(recipientId, senderId, type, title, message, metadata)
        .catch((err) => console.error(`${type} notification failed:`, err.message));

/** Short subscriptions do not get the 7-day reminder right after activation. */
const firstReminder = (endDate) => (endDate - Date.now() <= 7 * DAY ? "week" : null);

/**
 * Activating, renewing, ending and correcting subscriptions.
 * An online payment provider can later call activate() in the same way as the coach does.
 */
class SubscriptionService {
    /**
     * @description First activation or renewal. An early renewal is added after the current end date.
     * @param {string} requestId sending the same one again returns the saved payment and changes nothing
     */
    static async activate(clientId, { packageId, durationDays, amount, paymentMethod, reference, note, requestId }, confirmedBy) {
        await ClientService.assertClient(clientId);

        let outcome;
        try {
            outcome = await inTransaction(async (session) => {
                const saved = await Payment.findOne({ requestId }).session(session);
                if (saved) {
                    if (saved.userId.toString() !== clientId.toString()) throw new ApiError(409, "This request was already used for another client");
                    return { payment: saved, isNew: false };
                }
                const pkg = await SubscriptionPackage.findById(packageId).session(session);
                if (!pkg) throw new ApiError(404, "Package not found");

                const now = new Date();
                const current = await Subscription.findOne({ customerId: clientId }).session(session);
                const isActive = current?.endDate > now;
                const days = durationDays ?? pkg.durationDays;
                const periodStart = isActive ? current.endDate : now;
                const periodEnd = new Date(periodStart.getTime() + days * DAY);

                const [payment] = await Payment.create([{
                    userId: clientId,
                    packageId: pkg._id,
                    packageTitle: pkg.title,
                    durationDays: days,
                    amount,
                    paymentMethod: amount === 0 ? "free" : paymentMethod,
                    reference: reference?.replace(/\s/g, "").toUpperCase() || undefined,
                    note: note || undefined,
                    periodStart,
                    periodEnd,
                    confirmedBy,
                    requestId,
                }], { session });
                await Subscription.updateOne(
                    { customerId: clientId },
                    {
                        $set: {
                            startDate: isActive ? current.startDate : now,
                            endDate: periodEnd,
                            packageTitle: pkg.title,
                            lastReminder: firstReminder(periodEnd),
                        },
                    },
                    { upsert: true, session }
                );
                return { payment, isNew: true, renewed: Boolean(current) };
            });
        } catch (error) {
            if (error.code === 11000 && error.keyPattern?.reference) {
                throw new ApiError(409, "This receipt number was already used for another payment", [{ code: "RECEIPT_USED" }]);
            }
            throw error;
        }

        const { payment, isNew, renewed } = outcome;
        if (isNew) {
            await notify(clientId, confirmedBy, "SUBSCRIPTION_ACTIVATED",
                renewed ? "Subscription renewed" : "Subscription activated",
                `Your ${payment.packageTitle} subscription is active until ${readable(payment.periodEnd)}.`,
                { paymentId: payment._id });
        }
        return { payment, isNew, subscription: await ClientService.getSubscription(clientId) };
    }

    /**
     * @description End a subscription now. Its payments stay, without the days that were not used.
     */
    static async end(clientId, endedBy) {
        await ClientService.assertClient(clientId);
        await inTransaction(async (session) => {
            const now = new Date();
            const ended = await Subscription.findOneAndUpdate(
                { customerId: clientId, endDate: { $gt: now } },
                { $set: { endDate: now, lastReminder: "ended" } },
                { session }
            );
            if (!ended) throw new ApiError(409, "This client has no active subscription");
            await Payment.updateMany(
                { userId: clientId, status: "completed", periodEnd: { $gt: now } },
                [{ $set: { periodStart: { $min: ["$periodStart", now] }, periodEnd: now } }],
                { session, updatePipeline: true }
            );
        });
        await notify(clientId, endedBy, "SUBSCRIPTION_ENDED", "Subscription ended",
            "Your coach ended your subscription. You can still see your plans and history.");
        return await ClientService.getSubscription(clientId);
    }

    /**
     * @description Correct a mistake: the payment stays in the history as voided, and the days of it that
     * are not used yet are taken back. Later payments move forward, so they keep all their days.
     */
    static async voidPayment(paymentId, reason, voidedBy) {
        const { payment, daysChanged, endDate } = await inTransaction(async (session) => {
            const now = new Date();
            const payment = await Payment.findOneAndUpdate(
                { _id: paymentId, status: "completed" },
                { $set: { status: "voided", voidedAt: now, voidedBy, voidReason: reason } },
                { new: true, session }
            );
            if (!payment) {
                if (await Payment.exists({ _id: paymentId }).session(session)) throw new ApiError(409, "This payment is already voided");
                throw new ApiError(404, "Payment not found");
            }

            const customerId = payment.userId;
            const unused = Math.max(0, payment.periodEnd - Math.max(now, payment.periodStart));
            if (unused > 0) {
                await Payment.updateMany(
                    { userId: customerId, status: "completed", periodStart: { $gte: payment.periodEnd } },
                    [{ $set: { periodStart: { $subtract: ["$periodStart", unused] }, periodEnd: { $subtract: ["$periodEnd", unused] } } }],
                    { session, updatePipeline: true }
                );
            }
            const latest = await Payment.findOne({ userId: customerId, status: "completed" }).sort("-periodEnd").session(session);
            if (!latest) {
                // Nothing was ever paid, so the client is waiting again
                await Subscription.deleteOne({ customerId }, { session });
                return { payment, daysChanged: unused > 0, endDate: null };
            }
            const subscription = await Subscription.findOne({ customerId }).session(session);
            subscription.packageTitle = latest.packageTitle;
            if (unused > 0) {
                subscription.endDate = new Date(subscription.endDate - unused);
                subscription.lastReminder = subscription.endDate <= now ? "ended" : null;
            }
            await subscription.save({ session });
            return { payment, daysChanged: unused > 0, endDate: subscription.endDate };
        });

        if (daysChanged) {
            const stillActive = endDate > new Date();
            await notify(payment.userId, voidedBy, stillActive ? "SUBSCRIPTION_CHANGED" : "SUBSCRIPTION_ENDED",
                stillActive ? "Subscription dates changed" : "Subscription ended",
                `Your coach cancelled a payment that was entered for you. ${stillActive ? `Your subscription now ends on ${readable(endDate)}.` : "Your subscription is not active now."}`);
        }
        return { payment, subscription: await ClientService.getSubscription(payment.userId) };
    }

    /**
     * @description Payments of one client, or of everyone, with totals that do not depend on the page
     */
    static async getPayments({ clientId, status, page = 1, limit = 20 }) {
        const scope = clientId ? { userId: new mongoose.Types.ObjectId(String(clientId)) } : {};
        const filter = { ...scope, ...(status && status !== "all" && { status }) };
        const thisMonth = {
            $gte: [
                { $dateTrunc: { date: "$createdAt", unit: "month", timezone: TIME_ZONE } },
                { $dateTrunc: { date: "$$NOW", unit: "month", timezone: TIME_ZONE } },
            ],
        };
        const [docs, total, [sums]] = await Promise.all([
            Payment.find(filter).populate(clientName).sort("-createdAt").skip((page - 1) * limit).limit(limit).lean(),
            Payment.countDocuments(filter),
            Payment.aggregate([
                { $match: { ...scope, status: "completed" } },
                {
                    $group: {
                        _id: null,
                        received: { $sum: "$amount" },
                        receivedThisMonth: { $sum: { $cond: [thisMonth, "$amount", 0] } },
                        payments: { $sum: 1 },
                    },
                },
            ]),
        ]);
        return {
            docs,
            total,
            page,
            pages: Math.ceil(total / limit),
            currency: CURRENCY,
            totals: {
                received: sums?.received ?? 0,
                receivedThisMonth: sums?.receivedThisMonth ?? 0,
                payments: sums?.payments ?? 0,
            },
        };
    }

    static async getPayment(filter) {
        const payment = await Payment.findOne(filter).populate(clientName).lean();
        if (!payment) throw new ApiError(404, "Payment not found");
        return payment;
    }

    /**
     * @description Tell clients 7 days and 1 day before the end, and both sides when it ended.
     * Safe to run at any time and as often as needed: each message is sent once per end date.
     */
    static async sendReminders() {
        const now = Date.now();
        const due = await Subscription.find({ endDate: { $lte: new Date(now + 7 * DAY) }, lastReminder: { $ne: "ended" } }).lean();
        if (due.length === 0) return 0;

        const coachId = await ClientService.getCoachId();
        const clients = await User.find({ _id: { $in: due.map((s) => s.customerId) }, isRestricted: false, isDeleted: { $ne: true } })
            .select("username").populate("profile", "fullName").lean();
        const byId = new Map(clients.map((c) => [c._id.toString(), c]));

        let sent = 0;
        for (const { _id, customerId, endDate, lastReminder } of due) {
            const client = byId.get(customerId.toString());
            const left = endDate - now;
            const stage = left <= 0 ? "ended" : left <= DAY ? "day" : "week";
            if (!client || stage === lastReminder) continue;

            // Claimed before sending, and only if the subscription was not renewed in the meantime
            const claim = await Subscription.updateOne({ _id, endDate, lastReminder }, { $set: { lastReminder: stage } });
            if (claim.modifiedCount === 0) continue;
            sent++;
            if (stage === "ended") {
                await notify(customerId, coachId, "SUBSCRIPTION_ENDED", "Subscription ended",
                    "Your subscription has ended. You can still see your plans and history. Renew to add new records.");
                await notify(coachId, customerId, "SUBSCRIPTION_ENDED", "Subscription ended",
                    `The subscription of ${client.profile?.fullName || client.username} has ended.`, { customerId });
            } else {
                await notify(customerId, coachId, "SUBSCRIPTION_ENDING", "Subscription ends soon",
                    `Your subscription ends on ${readable(endDate)}. Renew before then: you will not lose any days.`);
            }
        }
        return sent;
    }
}

export { SubscriptionService };
