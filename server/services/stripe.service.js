import Stripe from 'stripe';
import { ApiError } from '../utils/ApiError.js';
import Payment from '../models/Payment.model.js';
import { NotificationService } from './notification.service.js';
import { User } from '../models/User.model.js';
import { Profile } from '../models/Profile.model.js';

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
    static async createCheckoutSession(coachId, userId, amount) {
        const client = this.stripeClient;
        if (!client) throw new ApiError(500, "Stripe configuration missing");

        // 1. Prepare Line Items for Stripe
        const lineItems = [{
            price_data: {
                currency: 'usd',
                product_data: {
                    name: `Subscription with Coach (ID: ${coachId})`,
                    description: "Access to personalized training and fitness plans."
                },
                unit_amount: Math.round(amount * 100), // Amount in cents
            },
            quantity: 1,
        }];

        // 2. Create the Session
        const baseUrl = process.env.CLIENT_URL || process.env.APP_URL || "http://localhost:8000";

        const session = await client.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: lineItems,
            success_url: `${baseUrl}/api/v1/payments/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/api/v1/payments/cancel`,
            metadata: {
                coachId: coachId.toString(),
                userId: userId ? userId.toString() : "guest",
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

            // Check if already processed to prevent duplicate notifications
            const existingPayment = await Payment.findOne({ transactionId: session.payment_intent });
            if (!existingPayment || existingPayment.status !== "completed") {
                // Create/Update Payment Record using upsert to avoid duplicates
                await Payment.findOneAndUpdate(
                    { transactionId: session.payment_intent },
                    {
                        userId,
                        coachId,
                        amount: session.amount_total / 100,
                        paymentMethod: "card",
                        status: "completed"
                    },
                    { upsert: true, new: true }
                );

                // Assign the coach and set subscription status on the customer's profile
                await Profile.findOneAndUpdate(
                    { userId },
                    { 
                        $set: { 
                            coachId,
                            subscriptionStatus: "active",
                            subscriptionPlan: "Premium Coaching"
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
