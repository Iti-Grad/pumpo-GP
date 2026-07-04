import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const subscriptionSchema = new Schema({
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    packageId: { type: Schema.Types.ObjectId, ref: "SubscriptionPackage", required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment", index: true },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    status: {
        type: String,
        enum: ["active", "expired", "cancelled", "refunded"],
        default: "active",
        index: true
    },
    autoRenew: { type: Boolean, default: false }
}, { timestamps: true });

applyGlobalTransform(subscriptionSchema);
subscriptionSchema.plugin(mongoosePaginate);

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
