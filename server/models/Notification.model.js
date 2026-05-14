import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const notificationSchema = new Schema({
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { 
        type: String, 
        enum: ['PAYMENT_RECEIVED', 'WORKOUT_COMPLETED', 'NEW_MESSAGE', 'CHECKIN_SUBMITTED', 'NUTRITION_LOG_SUBMITTED', 'WORKOUT_LOG_SUBMITTED'],
        required: true 
    },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });

applyGlobalTransform(notificationSchema);

export const Notification = mongoose.model("Notification", notificationSchema);
