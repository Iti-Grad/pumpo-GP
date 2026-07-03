import express from "express";
import {
    createCheckoutSession,
    handleStripeWebhook,
    handlePaymentSuccess,
    verifySession,
    getMyPayments,
    getMyPaymentById,
    getAllPaymentsForAdmin
} from "../../controllers/payment.controller.js";
import { optionalAuth, verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

router.post("/create-checkout-session", optionalAuth, createCheckoutSession);
router.post("/webhook", handleStripeWebhook);
router.get("/success", handlePaymentSuccess);
router.get("/verify-session/:id", verifySession);

router.get("/all", verifyJWT, authorizeRoles("Admin"), validate(schemas.query.payments, "query"), getAllPaymentsForAdmin);
router.get("/", verifyJWT, validate(schemas.query.payments, "query"), getMyPayments);
router.get("/:id", verifyJWT, validate(schemas.params.objectId, "params"), getMyPaymentById);


export default router;