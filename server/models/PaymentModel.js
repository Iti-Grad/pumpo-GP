import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    amount: { type: Number, required: true },
    paymentMethod: { type: String },
    status: { type: String, default: "pending" },
    transactionId: { type: String }
}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
