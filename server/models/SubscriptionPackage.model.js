import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const subscriptionPackageSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 }, // EGP
    durationDays: { type: Number, required: true, min: 1, default: 30 },
    isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

applyGlobalTransform(subscriptionPackageSchema);

export const SubscriptionPackage = mongoose.model("SubscriptionPackage", subscriptionPackageSchema);
