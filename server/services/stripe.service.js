import Stripe from 'stripe';
import { ApiError } from '../utils/ApiError.js';
import Payment from '../models/Payment.model.js';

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
            success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/payment/cancel`,
            metadata: {
                coachId: coachId.toString(),
                userId: userId ? userId.toString() : "guest",
            },
        });

        return session;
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
            throw new ApiError(400, `Webhook Error: ${err.message}`);
        }

        // Handle the checkout.session.completed event
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const coachId = session.metadata.coachId;
            const userId = session.metadata.userId;

            // Create/Update Payment Record
            await Payment.create({
                userId,
                coachId,
                amount: session.amount_total / 100,
                paymentMethod: "card",
                status: "completed",
                transactionId: session.payment_intent
            });
        }

        return { received: true };
    }
}

export { StripeService };
