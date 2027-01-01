import { User } from "../models/User.model.js";
import { Profile } from "../models/Profile.model.js";
import Payment from "../models/Payment.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { WorkoutLog } from "../models/WorkoutLog.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { NutritionLog } from "../models/NutritionLog.model.js";
import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { AdherenceScore } from "../models/Score.model.js";
import { CheckIn } from "../models/CheckIn.model.js";
import { Notification } from "../models/Notification.model.js";
import { AIAnalysis } from "../models/AIAnalysis.model.js";
import { PlanAdjustment } from "../models/PlanAdjustment.model.js";
import { Session } from "../models/Session.model.js";
import { ApiError } from "../utils/ApiError.js";
import { disconnectUser } from "../config/socket.js";
import { ProgressService } from "./progress.service.js";
import { StorageService } from "./storage.service.js";

/**
 * Erases a client and everything that belongs to them, for good. The account goes last,
 * so when a step fails the client is still in the list and the coach can try again.
 */
export const eraseClient = async (clientId, confirmEmail) => {
    const client = await User.findOne({ _id: clientId, role: "Customer" }).populate("profile");
    if (!client) throw new ApiError(404, "Client not found");
    if (confirmEmail.trim().toLowerCase() !== client.email) {
        throw new ApiError(400, "This is not the client's email address");
    }

    const userId = client._id;
    await ProgressService.deleteAllOf(userId); // first, because the files must really be gone
    await StorageService.deleteFile("avatars", client.profile?.avatar);
    await Promise.all([
        ...[Payment, WorkoutLog, NutritionLog, AdherenceScore, CheckIn, AIAnalysis, PlanAdjustment, Session, Profile]
            .map((model) => model.deleteMany({ userId })),
        ...[WorkoutPlan, NutritionPlan, Subscription].map((model) => model.deleteMany({ customerId: userId })),
        Notification.deleteMany({ $or: [{ recipientId: userId }, { senderId: userId }] }),
    ]);
    await User.deleteOne({ _id: userId });
    disconnectUser(userId);
};
