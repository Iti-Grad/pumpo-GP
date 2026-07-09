import Stripe from 'stripe';
import { ApiError } from '../utils/ApiError.js';
import Payment from '../models/Payment.model.js';
import { NotificationService } from './notification.service.js';
import { User } from '../models/User.model.js';
import { Profile } from '../models/Profile.model.js';
import { Subscription } from '../models/Subscription.model.js';
import { SubscriptionPackage } from '../models/SubscriptionPackage.model.js';

class StripeService {
    // Lazy getter for Stripe to avoid initialization errors before dotenv loads
    static get stripeClient() {
        if (!process.env.STRIPE_SECRET_KEY) {
            return null;
        }
        return new Stripe(process.env.STRIPE_SECRET_KEY);
    }

    /**
     * @description Create a Stripe Checkout Session for Coach Subscription
     */
    static async createCheckoutSession(coachId, userId, packageId) {
        const client = this.stripeClient;
        if (!client) throw new ApiError(500, "Stripe configuration missing");

        const pkg = await SubscriptionPackage.findById(packageId);
        if (!pkg) throw new ApiError(404, "Subscription package not found");
        const amount = pkg.price;

        // 1. Prepare Line Items for Stripe
        const lineItems = [{
            price_data: {
                currency: 'usd',
                product_data: {
                    name: `Coaching Subscription: ${pkg.title}`,
                    description: pkg.description || "Access to personalized training and fitness plans."
                },
                unit_amount: Math.round(amount * 100), // Amount in cents
            },
            quantity: 1,
        }];

        // 2. Create the Session — redirect back to the frontend, which verifies
        // the session via GET /api/v1/payments/verify-session/:id
        const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

        const session = await client.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: lineItems,
            success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${clientUrl}/coaches`,
            metadata: {
                coachId: coachId.toString(),
                userId: userId ? userId.toString() : "guest",
                packageId: packageId.toString(),
            },
        });

        return session;
    }


    /**
     * @description Retrieve a Stripe Checkout Session
     */
    static async getCheckoutSession(sessionId) {
        const client = this.stripeClient;
        if (!client) throw new ApiError(500, "Stripe configuration missing");

        try {
            return await client.checkout.sessions.retrieve(sessionId);
        } catch (error) {
            throw new ApiError(400, `Stripe Session Error: ${error.message}`);
        }
    }

    /**
     * @description Verify and handle Stripe Webhook
     */
    static async handleWebhook(signature, rawBody) {
        const client = this.stripeClient;
        if (!client) throw new ApiError(500, "Stripe configuration missing");

        let event;

        try {
            event = client.webhooks.constructEvent(
                rawBody,
                signature,
                process.env.STRIPE_WEBHOOK_SECRET
            );
        } catch (err) {
            console.error("Stripe Webhook Error:", err.message);
            throw new ApiError(400, `Webhook Error: ${err.message}`);
        }

        // Handle the checkout.session.completed event
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const coachId = session.metadata.coachId;
            const userId = session.metadata.userId;
            const packageId = session.metadata.packageId;

            // Check if already processed to prevent duplicate notifications
            const existingPayment = await Payment.findOne({ transactionId: session.payment_intent });
            if (!existingPayment || existingPayment.status !== "completed") {
                const pkg = await SubscriptionPackage.findById(packageId);
                if (!pkg) {
                    console.error("Fulfillment Error: Subscription package not found:", packageId);
                    return { received: true };
                }

                // Deactivate any active subscriptions for this customer to prevent duplicates
                await Subscription.updateMany(
                    { customerId: userId, status: "active" },
                    { $set: { status: "expired" } }
                );

                const now = new Date();
                const subscription = await Subscription.create({
                    customerId: userId,
                    coachId,
                    packageId,
                    startDate: now,
                    endDate: new Date(now.getTime() + pkg.durationDays * 24 * 60 * 60 * 1000),
                    status: "active"
                });

                // Create/Update Payment Record using upsert to avoid duplicates
                const payment = await Payment.findOneAndUpdate(
                    { transactionId: session.payment_intent },
                    {
                        userId,
                        coachId,
                        amount: session.amount_total / 100,
                        paymentMethod: "card",
                        status: "completed",
                        subscriptionId: subscription._id
                    },
                    { upsert: true, new: true }
                );

                subscription.paymentId = payment._id;
                await subscription.save();

                // Assign the coach and set subscription status on the customer's profile
                await Profile.findOneAndUpdate(
                    { userId },
                    { 
                        $set: { 
                            coachId,
                            subscriptionStatus: "active",
                            subscriptionPlan: pkg.title
                        } 
                    },
                    { upsert: true }
                );

                // Notify Coach
                const profile = await Profile.findOne({ userId });
                const displayName = profile?.fullName || "A customer";
                await NotificationService.sendNotification(
                    coachId,
                    userId,
                    'PAYMENT_SUCCESS',
                    'Payment Success',
                    `${displayName} purchased Premium Plan.`,
                    { amount: session.amount_total / 100, transactionId: session.payment_intent }
                );

                // Notify Customer about Coach Assignment
                const coach = await User.findById(coachId);
                const coachName = coach?.fullName || coach?.username || "Coach";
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

        return { received: true };
    }
}

export { StripeService };
