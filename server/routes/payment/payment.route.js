import express from "express";
import {
    createCheckoutSession,
    handleStripeWebhook,
    handlePaymentSuccess,
    verifySession,
    getMyPayments,
    getMyPaymentById,
    getAllPaymentsForAdmin,
} from "../../controllers/payment.controller.js";
import { optionalAuth, verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

router.post("/create-checkout-session", optionalAuth, createCheckoutSession);
router.post("/webhook", handleStripeWebhook);
router.get("/success", verifyJWT, handlePaymentSuccess);
router.get("/verify-session/:id", verifyJWT, verifySession);

// router.post("/create", verifyJWT, createPayment);
router.get("/all", verifyJWT, authorizeRoles("Admin"), getAllPaymentsForAdmin);
// router.get("/:id", verifyJWT, authorizeRoles("Admin", "Coach", "Customer"), getPaymentById);

router.get("/my-payments", verifyJWT, validate(schemas.query.payments, "query"), getMyPayments);
router.get("/my-payments/:id", verifyJWT, getMyPaymentById);


export default router;