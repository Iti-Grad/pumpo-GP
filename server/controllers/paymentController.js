import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { StripeService } from "../services/stripe.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const createCheckoutSession = asyncHandler(async (req, res) => {
    const { coachId, amount } = req.body;
    const userId = req.user?._id;

    if (!coachId) {
        throw new ApiError(400, "Coach ID is required");
    }

    const session = await StripeService.createCheckoutSession(coachId, userId, amount);

    return res.status(200).json(
        new ApiResponse(200, session, "Checkout session created successfully")
    );
});

const handleStripeWebhook = asyncHandler(async (req, res) => {
    const sig = req.headers['stripe-signature'];

    // Stripe webhooks require the raw body
    const result = await StripeService.handleWebhook(sig, req.body);

    return res.status(200).json(result);
});

// Stubs for other methods mentioned in paymentRoute.js
const createPayment = asyncHandler(async (req, res) => {
    throw new ApiError(501, "Not implemented");
});

const getAllPayments = asyncHandler(async (req, res) => {
    throw new ApiError(501, "Not implemented");
});

const getPaymentById = asyncHandler(async (req, res) => {
    throw new ApiError(501, "Not implemented");
});

const updatePaymentStatus = asyncHandler(async (req, res) => {
    throw new ApiError(501, "Not implemented");
});

export {
    createCheckoutSession,
    handleStripeWebhook,
    createPayment,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus
};
