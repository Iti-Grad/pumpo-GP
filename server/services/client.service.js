import { User } from "../models/User.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getAiMode } from "./analysis/ai.js";

export const CLIENT_STATES = ["waiting", "active", "expired"];

const NEVER_SUBSCRIBED = Object.freeze({ state: "waiting", startsAt: null, endsAt: null, packageTitle: null });

const currentOnly = () => ({ endDate: { $gt: new Date() } });

/**
 * Who the clients are and what they may do.
 *
 * waiting: never had a subscription. active: has one now. expired: had one before.
 * The state is always calculated from the end date and never stored, so it cannot be out of date.
 */
class ClientService {
    /**
     * @description The one coach of this platform, or null before the account is created
     */
    static async getCoachId() {
        const coach = await User.findOne({ role: "Coach", isDeleted: { $ne: true } }).select("_id").lean();
        return coach?._id ?? null;
    }

    /**
     * @description Subscription state of several clients
     * @returns {Promise<Map<string, {state: string, startsAt: Date|null, endsAt: Date|null, packageTitle: string|null}>>}
     */
    static async getSubscriptions(clientIds) {
        const subscriptions = await Subscription.find({ customerId: { $in: clientIds } }).lean();

        const now = new Date();
        const result = new Map(clientIds.map((id) => [id.toString(), NEVER_SUBSCRIBED]));
        for (const { customerId, startDate, endDate, packageTitle } of subscriptions) {
            result.set(customerId.toString(), {
                state: endDate > now ? "active" : "expired",
                startsAt: startDate,
                endsAt: endDate,
                packageTitle: packageTitle ?? null,
            });
        }
        return result;
    }

    static async getSubscription(clientId) {
        return (await this.getSubscriptions([clientId])).get(clientId.toString());
    }

    /**
     * @description The logged-in user as the website needs them: for a client this includes the
     * subscription state and the coach
     */
    static async describeAccount(user) {
        const account = user.toJSON();
        if (user.role !== "Customer") return { ...account, aiMode: getAiMode() };
        const [subscription, coachId] = await Promise.all([this.getSubscription(user._id), this.getCoachId()]);
        return { ...account, subscription, coachId };
    }

    static async getActiveClientIds() {
        return await Subscription.distinct("customerId", currentOnly());
    }

    /**
     * @description Query filter on User for one state
     */
    static async filterByState(state) {
        const activeIds = await this.getActiveClientIds();
        if (state === "active") return { _id: { $in: activeIds } };
        const everIds = await Subscription.distinct("customerId");
        if (state === "waiting") return { _id: { $nin: everIds } };
        return { _id: { $in: everIds, $nin: activeIds } };
    }

    static async isClient(userId) {
        return Boolean(await User.exists({ _id: userId, role: "Customer" }));
    }

    static async assertClient(userId) {
        if (!await this.isClient(userId)) throw new ApiError(404, "Client not found");
    }

    /** New plans and AI analysis are only for clients with a current subscription. */
    static async assertActiveClient(userId) {
        await this.assertClient(userId);
        if (!await Subscription.exists({ customerId: userId, ...currentOnly() })) {
            throw new ApiError(403, "This client has no active subscription", [{ code: "CLIENT_NOT_ACTIVE" }]);
        }
    }
}

export { ClientService };
