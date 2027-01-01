import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

export const CURRENCY = "EGP";
export const PAYMENT_METHODS = ["instapay", "vodafone_cash", "bank_transfer", "cash", "other"];

/**
 * One activation or renewal, confirmed by the coach. Payments are never deleted or overwritten:
 * a mistake is voided. The package is copied, so later changes to it do not alter history.
 */
const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    packageId: { type: Schema.Types.ObjectId, ref: "SubscriptionPackage" },
    packageTitle: { type: String, required: true },
    durationDays: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: CURRENCY },
    paymentMethod: { type: String, enum: [...PAYMENT_METHODS, "free"], required: true },
    reference: { type: String }, // receipt number
    note: { type: String }, // only the coach sees this
    status: { type: String, enum: ["completed", "voided"], default: "completed" },
    // The days this payment pays for. Periods of one client never overlap.
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    confirmedBy: { type: Schema.Types.ObjectId, ref: "User" },
    requestId: { type: String, required: true, unique: true }, // the same request sent twice counts once
    voidedAt: { type: Date },
    voidedBy: { type: Schema.Types.ObjectId, ref: "User" },
    voidReason: { type: String },
}, { timestamps: true });

// One receipt pays once. A voided payment frees its receipt, so it can be entered for the right client.
paymentSchema.index(
    { paymentMethod: 1, reference: 1 },
    { name: "receipt_used_once", unique: true, partialFilterExpression: { reference: { $type: "string" }, status: "completed" } }
);

applyGlobalTransform(paymentSchema);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
