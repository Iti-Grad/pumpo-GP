import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { PackageService } from "../services/package.service.js";
import { SubscriptionService } from "../services/subscription.service.js";

const withoutNotes = ({ note, voidReason, requestId, confirmedBy, voidedBy, ...payment }) => payment;
const paging = ({ page, limit }) => ({ page: Number(page) || 1, limit: Number(limit) || 20 });

// ── Everyone ─────────────────────────────────────────────────────────────────

/** GET /api/v1/packages */
const getPackageOffer = asyncHandler(async (req, res) => {
    const offer = await PackageService.getOffer({ withContact: Boolean(req.user) });
    return res.status(200).json(new ApiResponse(200, offer, "Packages retrieved successfully"));
});

// ── The client's own payments, without the coach's private notes ─────────────

/** GET /api/v1/payments/my-payments */
const getMyPayments = asyncHandler(async (req, res) => {
    const data = await SubscriptionService.getPayments({ ...paging(req.query), status: req.query.status, clientId: req.user._id });
    return res.status(200).json(new ApiResponse(200, { ...data, docs: data.docs.map(withoutNotes) }, "Payments retrieved successfully"));
});

/** GET /api/v1/payments/my-payments/:id */
const getMyPaymentById = asyncHandler(async (req, res) => {
    const payment = await SubscriptionService.getPayment({ _id: req.params.id, userId: req.user._id });
    return res.status(200).json(new ApiResponse(200, withoutNotes(payment), "Payment retrieved successfully"));
});

// ── Coach ────────────────────────────────────────────────────────────────────

/** POST /api/v1/coach/clients/:id/activate */
const activateSubscription = asyncHandler(async (req, res) => {
    const { isNew, ...data } = await SubscriptionService.activate(req.params.id, req.body, req.user._id);
    const status = isNew ? 201 : 200;
    return res.status(status).json(new ApiResponse(status, data, "Subscription activated successfully"));
});

/** POST /api/v1/coach/clients/:id/end-subscription */
const endSubscription = asyncHandler(async (req, res) => {
    const subscription = await SubscriptionService.end(req.params.id, req.user._id);
    return res.status(200).json(new ApiResponse(200, { subscription }, "Subscription ended successfully"));
});

/** GET /api/v1/coach/payments */
const getCoachPayments = asyncHandler(async (req, res) => {
    const data = await SubscriptionService.getPayments({ ...paging(req.query), status: req.query.status, clientId: req.query.clientId });
    return res.status(200).json(new ApiResponse(200, data, "Payments retrieved successfully"));
});

/** GET /api/v1/coach/payments/:id */
const getCoachPaymentById = asyncHandler(async (req, res) => {
    const payment = await SubscriptionService.getPayment({ _id: req.params.id });
    return res.status(200).json(new ApiResponse(200, payment, "Payment retrieved successfully"));
});

/** POST /api/v1/coach/payments/:id/void */
const voidPayment = asyncHandler(async (req, res) => {
    const data = await SubscriptionService.voidPayment(req.params.id, req.body.reason, req.user._id);
    return res.status(200).json(new ApiResponse(200, data, "Payment voided successfully"));
});

/** GET /api/v1/coach/packages */
const getPackages = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(200, await PackageService.getAll(), "Packages retrieved successfully"));
});

/** POST /api/v1/coach/packages */
const createPackage = asyncHandler(async (req, res) => {
    return res.status(201).json(new ApiResponse(201, await PackageService.create(req.body), "Package created successfully"));
});

/** PATCH /api/v1/coach/packages/:id */
const updatePackage = asyncHandler(async (req, res) => {
    const pkg = await PackageService.update(req.params.id, req.body);
    return res.status(200).json(new ApiResponse(200, pkg, "Package updated successfully"));
});

export {
    getPackageOffer,
    getMyPayments,
    getMyPaymentById,
    activateSubscription,
    endSubscription,
    getCoachPayments,
    getCoachPaymentById,
    voidPayment,
    getPackages,
    createPackage,
    updatePackage,
};
