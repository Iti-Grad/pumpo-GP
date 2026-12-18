import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRequest, mockResponse, runController, expectApiError } from "../../helpers/mockExpress.js";
import { mockQuery } from "../../helpers/mockQuery.js";

vi.mock("../../../services/stripe.service.js", () => ({
    StripeService: {
        createCheckoutSession: vi.fn(),
        handleWebhook: vi.fn(),
        getCheckoutSession: vi.fn(),
    },
}));
vi.mock("../../../models/Payment.model.js", () => ({
    default: {
        findOne: vi.fn(),
        findOneAndUpdate: vi.fn(),
        find: vi.fn(),
        countDocuments: vi.fn(),
        aggregate: vi.fn(),
    },
}));
vi.mock("../../../services/notification.service.js", () => ({
    NotificationService: { sendNotification: vi.fn(async () => ({})) },
}));
vi.mock("../../../models/User.model.js", () => ({
    User: { findById: vi.fn() },
}));
vi.mock("../../../models/Profile.model.js", () => ({
    Profile: { findOneAndUpdate: vi.fn() },
}));
vi.mock("../../../models/Subscription.model.js", () => ({
    Subscription: { findOne: vi.fn(), updateMany: vi.fn(), create: vi.fn() },
}));
vi.mock("../../../models/SubscriptionPackage.model.js", () => ({
    SubscriptionPackage: { findById: vi.fn() },
}));

const { StripeService } = await import("../../../services/stripe.service.js");
const Payment = (await import("../../../models/Payment.model.js")).default;
const { NotificationService } = await import("../../../services/notification.service.js");
const { User } = await import("../../../models/User.model.js");
const { Profile } = await import("../../../models/Profile.model.js");
const { Subscription } = await import("../../../models/Subscription.model.js");
const { SubscriptionPackage } = await import("../../../models/SubscriptionPackage.model.js");
const controller = await import("../../../controllers/payment.controller.js");

const paidSession = (overrides = {}) => ({
    payment_status: "paid",
    payment_intent: "pi_123456789012",
    amount_total: 4999,
    currency: "usd",
    customer_details: { email: "u@t.dev" },
    metadata: { userId: "u1", coachId: "c1", packageId: "pkg1" },
    ...overrides,
});

describe("payment.controller", () => {
    beforeEach(() => vi.clearAllMocks());

    describe("createCheckoutSession", () => {
        it("requires a packageId", async () => {
            const req = mockRequest({ user: { _id: "u1" }, body: {} });
            const res = mockResponse();
            const next = await runController(controller.createCheckoutSession, req, res);
            expectApiError(next, 400);
        });

        it("blocks users who already have an active subscription", async () => {
            Subscription.findOne.mockResolvedValue({ _id: "sub1" });
            const req = mockRequest({ user: { _id: "u1" }, body: { packageId: "pkg1" } });
            const res = mockResponse();
            const next = await runController(controller.createCheckoutSession, req, res);

            expectApiError(next, 400, "active subscription");
            expect(StripeService.createCheckoutSession).not.toHaveBeenCalled();
        });

        it("throws 404 for a missing package", async () => {
            Subscription.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue(null);
            const req = mockRequest({ user: { _id: "u1" }, body: { packageId: "ghost" } });
            const res = mockResponse();
            const next = await runController(controller.createCheckoutSession, req, res);
            expectApiError(next, 404);
        });

        it("creates the session using the package's coach", async () => {
            Subscription.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue({ _id: "pkg1", coachId: "c1" });
            StripeService.createCheckoutSession.mockResolvedValue({ id: "cs_1", url: "https://stripe" });
            const req = mockRequest({ user: { _id: "u1" }, body: { packageId: "pkg1" } });
            const res = mockResponse();
            await runController(controller.createCheckoutSession, req, res);

            expect(StripeService.createCheckoutSession).toHaveBeenCalledWith("c1", "u1", "pkg1");
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    it("handleStripeWebhook verifies the signature against the raw body", async () => {
        StripeService.handleWebhook.mockResolvedValue({ received: true });
        const req = mockRequest({
            headers: { "stripe-signature": "sig123" },
            rawBody: "raw-payload",
        });
        const res = mockResponse();
        await runController(controller.handleStripeWebhook, req, res);

        expect(StripeService.handleWebhook).toHaveBeenCalledWith("sig123", "raw-payload");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ received: true });
    });

    describe("verifySession", () => {
        it("rejects sessions owned by another user", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession());
            const req = mockRequest({ user: { _id: "intruder" }, params: { id: "cs_1" } });
            const res = mockResponse();
            const next = await runController(controller.verifySession, req, res);
            expectApiError(next, 403);
        });

        it("rejects guest sessions", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(
                paidSession({ metadata: { userId: "guest", coachId: "c1", packageId: "pkg1" } })
            );
            const req = mockRequest({ user: { _id: "u1" }, params: { id: "cs_1" } });
            const res = mockResponse();
            const next = await runController(controller.verifySession, req, res);
            expectApiError(next, 403);
        });

        it("returns unpaid sessions without fulfilling", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession({ payment_status: "unpaid" }));
            const req = mockRequest({ user: { _id: "u1" }, params: { id: "cs_1" } });
            const res = mockResponse();
            await runController(controller.verifySession, req, res);

            expect(Subscription.create).not.toHaveBeenCalled();
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ status: "unpaid", paymentId: undefined }) })
            );
        });

        it("skips re-fulfillment for already completed payments", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession());
            Payment.findOne.mockResolvedValue({ _id: "pay1", status: "completed" });
            const req = mockRequest({ user: { _id: "u1" }, params: { id: "cs_1" } });
            const res = mockResponse();
            await runController(controller.verifySession, req, res);

            expect(Subscription.create).not.toHaveBeenCalled();
            expect(NotificationService.sendNotification).not.toHaveBeenCalled();
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ paymentId: "pay1" }) })
            );
        });

        it("fulfills a fresh paid session: subscription, payment, profile, notifications", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession());
            Payment.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", durationDays: 30 });
            Subscription.updateMany.mockResolvedValue({});
            const subscription = { _id: "sub1", save: vi.fn(async () => {}) };
            Subscription.create.mockResolvedValue(subscription);
            Payment.findOneAndUpdate.mockResolvedValue({ _id: "pay1" });
            Profile.findOneAndUpdate.mockResolvedValue({});
            User.findById.mockReturnValue(mockQuery({ username: "someone", profile: null }));

            const req = mockRequest({ user: { _id: "u1" }, params: { id: "cs_1" } });
            const res = mockResponse();
            await runController(controller.verifySession, req, res);

            expect(Subscription.create).toHaveBeenCalledWith(expect.objectContaining({
                customerId: "u1", coachId: "c1", packageId: "pkg1", status: "active",
            }));
            expect(Payment.findOneAndUpdate).toHaveBeenCalledWith(
                { transactionId: "pi_123456789012" },
                expect.objectContaining({ amount: 49.99, status: "completed", subscriptionId: "sub1" }),
                { upsert: true, new: true }
            );
            expect(subscription.paymentId).toBe("pay1");
            expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
                { userId: "u1" },
                { $set: { coachId: "c1", subscriptionStatus: "active", subscriptionPlan: "Gold" } },
                { upsert: true }
            );
            expect(NotificationService.sendNotification).toHaveBeenCalledTimes(2);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ data: expect.objectContaining({ paymentId: "pay1", amount_total: 49.99 }) })
            );
        });
    });

    describe("handlePaymentSuccess", () => {
        it("requires session_id in the query", async () => {
            const req = mockRequest({ user: { _id: "u1" }, query: {} });
            const res = mockResponse();
            const next = await runController(controller.handlePaymentSuccess, req, res);
            expectApiError(next, 400);
        });

        it("rejects sessions owned by another user", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession());
            const req = mockRequest({ user: { _id: "intruder" }, query: { session_id: "cs_1" } });
            const res = mockResponse();
            const next = await runController(controller.handlePaymentSuccess, req, res);
            expectApiError(next, 403);
        });

        it("fulfills and renders the success page", async () => {
            StripeService.getCheckoutSession.mockResolvedValue(paidSession());
            Payment.findOne.mockResolvedValue(null);
            SubscriptionPackage.findById.mockResolvedValue({ title: "Gold", durationDays: 30 });
            Subscription.updateMany.mockResolvedValue({});
            Subscription.create.mockResolvedValue({ _id: "sub1", save: vi.fn(async () => {}) });
            Payment.findOneAndUpdate.mockResolvedValue({ _id: "pay1" });
            Profile.findOneAndUpdate.mockResolvedValue({});
            User.findById.mockReturnValue(mockQuery(null));

            const req = mockRequest({ user: { _id: "u1" }, query: { session_id: "cs_1" } });
            const res = mockResponse();
            await runController(controller.handlePaymentSuccess, req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            const html = res.send.mock.calls[0][0];
            expect(html).toContain("Payment Successful");
            expect(html).toContain("$49.99");
        });
    });

    describe("getMyPayments", () => {
        it("returns the user's payments with totals", async () => {
            Payment.find.mockReturnValue(mockQuery([{ _id: "pay1" }]));
            Payment.countDocuments.mockResolvedValue(1);
            Payment.aggregate.mockResolvedValue([{ total: 120 }]);
            const req = mockRequest({ user: { _id: "u1" }, query: {} });
            const res = mockResponse();
            await runController(controller.getMyPayments, req, res);

            expect(Payment.find).toHaveBeenCalledWith({ userId: "u1" });
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({ total: 1, totalSpent: 120 }),
            }));
        });

        it("applies the status filter but ignores status=all", async () => {
            Payment.find.mockReturnValue(mockQuery([]));
            Payment.countDocuments.mockResolvedValue(0);
            Payment.aggregate.mockResolvedValue([]);

            await runController(
                controller.getMyPayments,
                mockRequest({ user: { _id: "u1" }, query: { status: "completed" } }),
                mockResponse()
            );
            expect(Payment.find).toHaveBeenCalledWith({ userId: "u1", status: "completed" });

            await runController(
                controller.getMyPayments,
                mockRequest({ user: { _id: "u1" }, query: { status: "all" } }),
                mockResponse()
            );
            expect(Payment.find).toHaveBeenLastCalledWith({ userId: "u1" });
        });
    });

    describe("getMyPaymentById", () => {
        it("scopes non-admins to their own payments", async () => {
            Payment.findOne.mockReturnValue(mockQuery({ _id: "pay1" }));
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, params: { id: "pay1" } });
            const res = mockResponse();
            await runController(controller.getMyPaymentById, req, res);
            expect(Payment.findOne).toHaveBeenCalledWith({ _id: "pay1", userId: "u1" });
        });

        it("lets admins fetch any payment", async () => {
            Payment.findOne.mockReturnValue(mockQuery({ _id: "pay1" }));
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, params: { id: "pay1" } });
            const res = mockResponse();
            await runController(controller.getMyPaymentById, req, res);
            expect(Payment.findOne).toHaveBeenCalledWith({ _id: "pay1" });
        });

        it("throws 404 when not found", async () => {
            Payment.findOne.mockReturnValue(mockQuery(null));
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, params: { id: "ghost" } });
            const res = mockResponse();
            const next = await runController(controller.getMyPaymentById, req, res);
            expectApiError(next, 404);
        });
    });

    describe("getAllPaymentsForAdmin", () => {
        it("rejects non-admins with 403", async () => {
            const req = mockRequest({ user: { _id: "u1", role: "Customer" }, query: {} });
            const res = mockResponse();
            const next = await runController(controller.getAllPaymentsForAdmin, req, res);
            expectApiError(next, 403);
        });

        it("paginates all payments for admins", async () => {
            Payment.countDocuments.mockResolvedValue(21);
            const query = mockQuery([{ _id: "pay1" }]);
            Payment.find.mockReturnValue(query);
            const req = mockRequest({ user: { _id: "a1", role: "Admin" }, query: { page: "2", limit: "10", status: "completed" } });
            const res = mockResponse();
            await runController(controller.getAllPaymentsForAdmin, req, res);

            expect(Payment.countDocuments).toHaveBeenCalledWith({ status: "completed" });
            expect(query.skip).toHaveBeenCalledWith(10);
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({ totalDocs: 21, page: 2, totalPages: 3 }),
            }));
        });
    });
});
