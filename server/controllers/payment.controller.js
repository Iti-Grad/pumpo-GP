import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { StripeService } from "../services/stripe.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Payment from "../models/Payment.model.js";
import { NotificationService } from "../services/notification.service.js";
import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";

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

    // Use the rawBody captured in index.js via express.json verify callback
    const result = await StripeService.handleWebhook(sig, req.rawBody || req.body);

    return res.status(200).json(result);
});

/**
 * @description Verify a Stripe Checkout Session
 * @route GET /api/v1/payments/verify-session/:id
 */
const verifySession = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "Session ID is required");
    }

    const session = await StripeService.getCheckoutSession(id);

    // Ensure the caller owns this session
    const sessionUserId = session.metadata?.userId;
    if (!sessionUserId || sessionUserId === "guest" || req.user._id.toString() !== sessionUserId.toString()) {
        throw new ApiError(403, "You are not authorized to verify this session");
    }

    let payment = null;
    // If payment is successful, we update the database
    if (session.payment_status === "paid") {
        const coachId = session.metadata.coachId;
        const userId = session.metadata.userId;

        // Check if already processed to prevent duplicate notifications
        const existingPayment = await Payment.findOne({ transactionId: session.payment_intent });
        if (existingPayment && existingPayment.status === "completed") {
            payment = existingPayment;
        } else {
            // Ensure we record the payment if the webhook hasn't already
            payment = await Payment.findOneAndUpdate(
                { transactionId: session.payment_intent },
                {
                    userId,
                    coachId,
                    amount: session.amount_total / 100,
                    status: "completed",
                    paymentMethod: "card"
                },
                { upsert: true, new: true }
            );

            // Assign the coach to the customer's profile
            await Profile.findOneAndUpdate(
                { userId },
                { $set: { coachId } },
                { upsert: true }
            );

            // Notify Coach
            const [user, coach] = await Promise.all([
                User.findById(userId).populate("profile"),
                User.findById(coachId).populate("profile")
            ]);
            const displayName = user?.profile?.fullName || user?.username || "A customer";
            await NotificationService.sendNotification(
                coachId,
                userId,
                'PAYMENT_SUCCESS',
                'Payment Success',
                `${displayName} purchased Premium Plan.`,
                { amount: session.amount_total / 100, transactionId: session.payment_intent }
            );

            // Notify Customer about Coach Assignment
            const coachName = coach?.profile?.fullName || coach?.username || "Coach";
            await NotificationService.sendNotification(
                userId,
                coachId,
                'COACH_ASSIGNED',
                'Coach Assigned',
                `You have been assigned to Coach ${coachName}.`,
                { coachId }
            );
        }
    }

    return res.status(200).json(
        new ApiResponse(200, {
            paymentId: payment?._id,
            transactionId: session.payment_intent,
            status: session.payment_status,
            customer_email: session.customer_details?.email,
            amount_total: session.amount_total / 100,
            currency: session.currency,
            createdAt: payment?.createdAtReadable,
            updatedAt: payment?.updatedAtReadable,
            metadata: session.metadata
        }, "Session verified successfully")
    );
});

/**
 * @description Handle Stripe Success Redirect
 * @route GET /api/v1/payments/success
 */
const handlePaymentSuccess = asyncHandler(async (req, res) => {
    const { session_id } = req.query;

    if (!session_id) {
        throw new ApiError(400, "Session ID is missing in query params");
    }

    const session = await StripeService.getCheckoutSession(session_id);

    // Ensure the caller owns this session
    const sessionUserId = session.metadata?.userId;
    if (!sessionUserId || sessionUserId === "guest" || req.user._id.toString() !== sessionUserId.toString()) {
        throw new ApiError(403, "You are not authorized to access this session");
    }

    if (session.payment_status === "paid") {
        // Check if already processed to prevent duplicate notifications
        const existingPayment = await Payment.findOne({ transactionId: session.payment_intent });
        if (!existingPayment || existingPayment.status !== "completed") {
            await Payment.findOneAndUpdate(
                { transactionId: session.payment_intent },
                {
                    userId: session.metadata.userId,
                    coachId: session.metadata.coachId,
                    amount: session.amount_total / 100,
                    status: "completed",
                    paymentMethod: "card"
                },
                { upsert: true, new: true }
            );

            // Assign the coach to the customer's profile
            await Profile.findOneAndUpdate(
                { userId: session.metadata.userId },
                { $set: { coachId: session.metadata.coachId } },
                { upsert: true }
            );

            // Notify Coach
            const [user, coach] = await Promise.all([
                User.findById(session.metadata.userId).populate("profile"),
                User.findById(session.metadata.coachId).populate("profile")
            ]);
            const displayName = user?.profile?.fullName || user?.username || "A customer";
            await NotificationService.sendNotification(
                session.metadata.coachId,
                session.metadata.userId,
                'PAYMENT_SUCCESS',
                'Payment Success',
                `${displayName} purchased Premium Plan.`,
                { amount: session.amount_total / 100, transactionId: session.payment_intent }
            );

            // Notify Customer about Coach Assignment
            const coachName = coach?.profile?.fullName || coach?.username || "Coach";
            await NotificationService.sendNotification(
                session.metadata.userId,
                session.metadata.coachId,
                'COACH_ASSIGNED',
                'Coach Assigned',
                `You have been assigned to Coach ${coachName}.`,
                { coachId: session.metadata.coachId }
            );
        }
    }

    // Return a premium success page
    return res.status(200).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Payment Successful | Pumpo Fitness</title>
            <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
            <style>
                :root {
                    --primary: #4CAF50;
                    --secondary: #2E7D32;
                    --bg: #f4f7f6;
                    --card-bg: #ffffff;
                    --text: #333333;
                    --text-light: #666666;
                }
                body {
                    font-family: 'Outfit', sans-serif;
                    background-color: var(--bg);
                    margin: 0;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    color: var(--text);
                }
                .container {
                    background: var(--card-bg);
                    padding: 40px;
                    border-radius: 24px;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.05);
                    text-align: center;
                    max-width: 500px;
                    width: 90%;
                    animation: slideUp 0.6s ease-out;
                }
                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .icon-circle {
                    width: 80px;
                    height: 80px;
                    background: #e8f5e9;
                    border-radius: 50%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin: 0 auto 24px;
                }
                .icon-circle svg {
                    width: 40px;
                    height: 40px;
                    color: var(--primary);
                }
                h1 {
                    font-size: 28px;
                    font-weight: 700;
                    margin: 0 0 12px;
                    color: #1a1a1a;
                }
                p {
                    font-size: 16px;
                    color: var(--text-light);
                    line-height: 1.6;
                    margin: 0 0 32px;
                }
                .details-box {
                    background: #f9f9f9;
                    border-radius: 16px;
                    padding: 20px;
                    margin-bottom: 32px;
                    text-align: left;
                }
                .detail-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 12px;
                    font-size: 14px;
                }
                .detail-row:last-child { margin-bottom: 0; }
                .label { color: var(--text-light); }
                .value { font-weight: 600; color: #1a1a1a; }
                .btn {
                    display: inline-block;
                    background: var(--primary);
                    color: white;
                    text-decoration: none;
                    padding: 14px 32px;
                    border-radius: 12px;
                    font-weight: 600;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
                }
                .btn:hover {
                    background: var(--secondary);
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(76, 175, 80, 0.3);
                }
                .footer {
                    margin-top: 24px;
                    font-size: 12px;
                    color: #aaa;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="icon-circle">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
                <h1>Payment Successful!</h1>
                <p>Thank you for your purchase. Your payment has been processed and your access is now active.</p>
                
                <div class="details-box">
                    <div class="detail-row">
                        <span class="label">Amount Paid</span>
                        <span class="value">$${(session.amount_total / 100).toFixed(2)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Email</span>
                        <span class="value">${session.customer_details?.email || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Transaction ID</span>
                        <span class="value">${session.payment_intent.slice(-12)}...</span>
                    </div>
                </div>

                <a href="${process.env.CLIENT_URL || '#'}" class="btn">Return to Dashboard</a>
                
                <div class="footer">
                    &copy; 2026 Pumpo Fitness. All rights reserved.
                </div>
            </div>
        </body>
        </html>
    `);
});

// Implementations for manual payment methods
const createPayment = asyncHandler(async (req, res) => {
    const { userId, coachId, amount, paymentMethod, status, transactionId } = req.body;

    if (!amount) {
        throw new ApiError(400, "Amount is required");
    }

    const payment = await Payment.create({
        userId,
        coachId,
        amount,
        paymentMethod: paymentMethod || "manual",
        status: status || "pending",
        transactionId
    });

    if (payment.status === "completed") {
        // Assign the coach to the customer's profile
        await Profile.findOneAndUpdate(
            { userId },
            { $set: { coachId } },
            { upsert: true }
        );

        const [user, coach] = await Promise.all([
            User.findById(userId).populate("profile"),
            User.findById(coachId).populate("profile")
        ]);
        const displayName = user?.profile?.fullName || user?.username || "A customer";
        await NotificationService.sendNotification(
            coachId,
            userId,
            'PAYMENT_SUCCESS',
            'Payment Success',
            `${displayName} purchased Premium Plan.`,
            { amount, transactionId, paymentMethod: 'manual' }
        );

        // Notify Customer about Coach Assignment
        const coachName = coach?.profile?.fullName || coach?.username || "Coach";
        await NotificationService.sendNotification(
            userId,
            coachId,
            'COACH_ASSIGNED',
            'Coach Assigned',
            `You have been assigned to Coach ${coachName}.`,
            { coachId }
        );
    }

    return res.status(201).json(
        new ApiResponse(201, payment, "Payment recorded successfully")
    );
});

const getAllPayments = asyncHandler(async (req, res) => {
    const payments = await Payment.find()
        .populate({ path: "userId", select: "username email", populate: { path: "profile", select: "fullName" } })
        .populate({ path: "coachId", select: "username email", populate: { path: "profile", select: "fullName" } })
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, payments, "Payments retrieved successfully")
    );
});

const getPaymentById = asyncHandler(async (req, res) => {
    const payment = await Payment.findById(req.params.id)
        .populate({ path: "userId", select: "username email", populate: { path: "profile", select: "fullName" } })
        .populate({ path: "coachId", select: "username email", populate: { path: "profile", select: "fullName" } });

    if (!payment) {
        throw new ApiError(404, "Payment not found");
    }

    return res.status(200).json(
        new ApiResponse(200, payment, "Payment details retrieved successfully")
    );
});

export {
    createCheckoutSession,
    handleStripeWebhook,
    verifySession,
    handlePaymentSuccess,
    createPayment,
    getAllPayments,
    getPaymentById
};
