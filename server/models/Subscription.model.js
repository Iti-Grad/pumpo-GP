import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

/**
 * Answers one question: until when may this client add records? One per client.
 * What was paid is in Payment. Change this only through SubscriptionService.
 */
const subscriptionSchema = new Schema({
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    packageTitle: { type: String },
    // The last message sent about the current end date, so that none is sent twice
    lastReminder: { type: String, enum: ["week", "day", "ended", null], default: null },
}, { timestamps: true });

applyGlobalTransform(subscriptionSchema);

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
