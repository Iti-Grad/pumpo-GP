import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    coachId: { type: Schema.Types.ObjectId, ref: "User" },
    amount: { type: Number, required: true },
    paymentMethod: { type: String },
    status: { type: String, default: "pending" },
    transactionId: { type: String }
}, { timestamps: true });

applyGlobalTransform(paymentSchema);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
