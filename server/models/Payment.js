import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    coachId: { type: Schema.Types.ObjectId, ref: "User" },
    amount: { type: Number, required: true },
    paymentMethod: { type: String },
    status: { type: String, default: "pending" },
    transactionId: { type: String }
}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
