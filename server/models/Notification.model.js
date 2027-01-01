import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const notificationSchema = new Schema({
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
        type: String,
        enum: [
            'USER_REGISTERED',
            'PAYMENT_SUCCESS',
            'SUBSCRIPTION_ACTIVATED',
            'SUBSCRIPTION_CHANGED',
            'SUBSCRIPTION_ENDING',
            'SUBSCRIPTION_ENDED',
            'COACH_LINK_REQUEST',
            'COACH_ASSIGNED',
            'COACH_UNLINKED',
            'CLIENT_ASSIGNED',
            'PLAN_ASSIGNED',
            'WORKOUT_PLAN_ASSIGNED',
            'NUTRITION_PLAN_ASSIGNED',
            'PLAN_UPDATED',
            'WORKOUT_LOG_SUBMITTED',
            'NUTRITION_LOG_SUBMITTED',
            'ADHERENCE_SCORE_SUBMITTED',
            'PLAN_REMINDER',
            'USER_RESTRICTED',
            'USER_DEACTIVATED',
            'CLIENT_UNLINKED',
            'CLIENT_PROFILE_UPDATED',
            'LOG_UPDATED_BY_CLIENT',
            'PLAN_DELETED',
            'CHECKIN_SUBMITTED',
            'CONNECTION_REQUEST',
            'CONNECTION_ACCEPTED',
            'POST_LIKED',
            'POST_COMMENTED'
        ],
        required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });

applyGlobalTransform(notificationSchema);

export const Notification = mongoose.model("Notification", notificationSchema);
