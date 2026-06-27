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
import { verifyJWT, optionalAuth } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

router.post("/create-checkout-session", optionalAuth, createCheckoutSession);
router.post("/webhook", handleStripeWebhook);
router.get("/success", verifyJWT, handlePaymentSuccess);
router.get("/verify-session/:id", verifyJWT, verifySession);

router.post("/create", verifyJWT, createPayment);
router.get("/all", verifyJWT, authorizeRoles("Admin"), getAllPayments);
router.get("/:id", verifyJWT, authorizeRoles("Admin", "Coach", "Customer"), getPaymentById);


export default router;