import express from "express";
import { getMyPayments, getMyPaymentById } from "../../controllers/payment.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

router.get("/my-payments", verifyJWT, validate(schemas.query.payments, "query"), getMyPayments);
router.get("/my-payments/:id", verifyJWT, validate(schemas.params.objectId, "params"), getMyPaymentById);

export default router;
