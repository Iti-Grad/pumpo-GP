import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String },
    status: { type: String, default: "pending" },
    transactionId: { type: String },
    subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription", index: true }
}, { timestamps: true });

applyGlobalTransform(paymentSchema);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
