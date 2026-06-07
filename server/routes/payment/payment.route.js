import express from "express";
import {
    createPayment,
    getAllPayments,
    getPaymentById,
    createCheckoutSession,
    handleStripeWebhook,
    handlePaymentSuccess,
    verifySession
} from "../../controllers/payment.controller.js";
import { optionalAuth } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/create-checkout-session", optionalAuth, createCheckoutSession);
router.post("/webhook", handleStripeWebhook);
router.get("/success", handlePaymentSuccess);
router.get("/verify-session/:id", verifySession);

router.post("/create", createPayment);
router.get("/all", getAllPayments);
router.get("/:id", getPaymentById);


export default router;