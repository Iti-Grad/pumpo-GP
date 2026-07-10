import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const sessionsCreate = vi.fn();
const sessionsRetrieve = vi.fn();
const constructEvent = vi.fn();

vi.mock("stripe", () => ({
    default: vi.fn(function () {
        this.checkout = { sessions: { create: sessionsCreate, retrieve: sessionsRetrieve } };
        this.webhooks = { constructEvent };
    }),
}));
vi.mock("../../../models/Payment.model.js", () => ({
    default: { findOne: vi.fn(), findOneAndUpdate: vi.fn() },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../models/User.model.js", () => ({
    User: { findById: vi.fn() },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOneAndUpdate: vi.fn(), findOne: vi.fn() },
}));
vi.mock("../../../models/Subscription.model.js", () => ({
    Subscription: { updateMany: vi.fn(), create: vi.fn() },
}));
vi.mock("../../../models/SubscriptionPackage.model.js", () => ({
    SubscriptionPackage: { findById: vi.fn() },
}));

const Payment = (await import("../../../models/Payment.model.js")).default;
const { NotificationService } = await import("../../../services/notification.service.js");
const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { Subscription } = await import("../../../models/Subscription.model.js");
const { SubscriptionPackage } = await import("../../../models/SubscriptionPackage.model.js");
const { StripeService } = await import("../../../services/stripe.service.js");

describe("StripeService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        process.env.STRIPE_SECRET_KEY = "sk_test_123";
        process.env.STRIPE_WEBHOOK_SECRET = "whsec_123";
        process.env.CLIENT_URL = "https://app.test";
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        delete process.env.STRIPE_SECRET_KEY;
    });

    describe("createCheckoutSession", () => {
        it("throws 500 when Stripe is not configured", async () => {
            delete process.env.STRIPE_SECRET_KEY;
            await expect(StripeService.createCheckoutSession("c1", "u1", "pkg1")).rejects.toMatchObject({ statusCode: 500 });
        });

        it("throws 404 when the package does not exist", async () => {
            SubscriptionPackage.findById.mockResolvedValue(null);
            await expect(StripeService.createCheckoutSession("c1", "u1", "pkg1")).rejects.toMatchObject({ statusCode: 404 });
        });

        it("creates a checkout session with cents pricing and metadata", async () => {
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", description: "desc", price: 49.99 });
            const session = { id: "cs_1", url: "https://stripe/session" };
            sessionsCreate.mockResolvedValue(session);

            const result = await StripeService.createCheckoutSession("c1", "u1", "pkg1");

            expect(result).toBe(session);
            const args = sessionsCreate.mock.calls[0][0];
            expect(args.mode).toBe("payment");
            expect(args.line_items[0].price_data.unit_amount).toBe(4999);
            expect(args.line_items[0].price_data.product_data.name).toContain("Gold");
            expect(args.success_url).toContain("https://app.test");
            expect(args.metadata).toEqual({ coachId: "c1", userId: "u1", packageId: "pkg1" });
        });

        it("marks guest checkouts when no userId is given", async () => {
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", price: 10 });
            sessionsCreate.mockResolvedValue({});

            await StripeService.createCheckoutSession("c1", null, "pkg1");
            expect(sessionsCreate.mock.calls[0][0].metadata.userId).toBe("guest");
        });
    });

    describe("getCheckoutSession", () => {
        it("retrieves the session by id", async () => {
            sessionsRetrieve.mockResolvedValue({ id: "cs_1" });
            await expect(StripeService.getCheckoutSession("cs_1")).resolves.toEqual({ id: "cs_1" });
            expect(sessionsRetrieve).toHaveBeenCalledWith("cs_1");
        });

        it("wraps Stripe errors in a 400 ApiError", async () => {
            sessionsRetrieve.mockRejectedValue(new Error("No such session"));
            await expect(StripeService.getCheckoutSession("bad")).rejects.toMatchObject({
                statusCode: 400,
                message: expect.stringContaining("No such session"),
            });
        });

        it("throws 500 when Stripe is not configured", async () => {
            delete process.env.STRIPE_SECRET_KEY;
            await expect(StripeService.getCheckoutSession("cs_1")).rejects.toMatchObject({ statusCode: 500 });
        });
    });

    describe("handleWebhook", () => {
        const completedEvent = {
            type: "checkout.session.completed",
            data: {
                object: {
                    payment_intent: "pi_1",
                    amount_total: 4999,
                    metadata: { coachId: "c1", userId: "u1", packageId: "pkg1" },
                },
            },
        };

        it("throws 400 on signature verification failure", async () => {
            constructEvent.mockImplementation(() => {
                throw new Error("bad signature");
            });
            await expect(StripeService.handleWebhook("sig", "raw")).rejects.toMatchObject({
                statusCode: 400,
                message: expect.stringContaining("bad signature"),
            });
        });

        it("ignores non-checkout events", async () => {
            constructEvent.mockReturnValue({ type: "payment_intent.created" });
            await expect(StripeService.handleWebhook("sig", "raw")).resolves.toEqual({ received: true });
            expect(Payment.findOne).not.toHaveBeenCalled();
        });

        it("fulfills a completed checkout: subscription, payment, profile, notifications", async () => {
            constructEvent.mockReturnValue(completedEvent);
            Payment.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", durationDays: 30 });
            Subscription.updateMany.mockResolvedValue({});
            const subscription = { _id: "sub1", save: vi.fn().mockResolvedValue(true) };
            Subscription.create.mockResolvedValue(subscription);
            Payment.findOneAndUpdate.mockResolvedValue({ _id: "pay1" });
            Profile.findOneAndUpdate.mockResolvedValue({});
            Profile.findOne.mockResolvedValue({ fullName: "Jane" });
            User.findById.mockResolvedValue({ username: "coach" });

            const result = await StripeService.handleWebhook("sig", "raw");

            expect(result).toEqual({ received: true });
            expect(Subscription.updateMany).toHaveBeenCalledWith(
                { customerId: "u1", status: "active" },
                { $set: { status: "expired" } }
            );
            expect(Subscription.create).toHaveBeenCalledWith(
                expect.objectContaining({ customerId: "u1", coachId: "c1", packageId: "pkg1", status: "active" })
            );
            expect(Payment.findOneAndUpdate).toHaveBeenCalledWith(
                { transactionId: "pi_1" },
                expect.objectContaining({ amount: 49.99, status: "completed", subscriptionId: "sub1" }),
                { upsert: true, new: true }
            );
            expect(subscription.paymentId).toBe("pay1");
            expect(subscription.save).toHaveBeenCalled();
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1" },
                { $set: { coachId: "c1", subscriptionStatus: "active", subscriptionPlan: "Gold" } },
                { upsert: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledTimes(2);
        });

        it("skips fulfillment when the payment was already completed", async () => {
            constructEvent.mockReturnValue(completedEvent);
            Payment.findOne.mockResolvedValue({ status: "completed" });

            await expect(StripeService.handleWebhook("sig", "raw")).resolves.toEqual({ received: true });
            expect(Subscription.create).not.toHaveBeenCalled();
            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
        });

        it("acknowledges but does not fulfill when the package is missing", async () => {
            constructEvent.mockReturnValue(completedEvent);
            Payment.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue(null);

            await expect(StripeService.handleWebhook("sig", "raw")).resolves.toEqual({ received: true });
            expect(Subscription.create).not.toHaveBeenCalled();
        });
    });
});
