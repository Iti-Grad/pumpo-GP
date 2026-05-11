import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    coachId: { type: Schema.Types.ObjectId, ref: "User" },
    amount: { type: Number, required: true },
    paymentMethod: { type: String },
    status: { type: String, default: "pending" },
    transactionId: { type: String }
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            if (ret.createdAt) {
                ret.createdAtReadable = new Date(ret.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });
            }
            if (ret.updatedAt) {
                ret.updatedAtReadable = new Date(ret.updatedAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });
            }
            return ret;
        }
    }
});

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
