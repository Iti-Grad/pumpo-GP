import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const subscriptionPackageSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1, default: 30 },
    isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

applyGlobalTransform(subscriptionPackageSchema);
subscriptionPackageSchema.plugin(mongoosePaginate);

export const SubscriptionPackage = mongoose.model("SubscriptionPackage", subscriptionPackageSchema);
