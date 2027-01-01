import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const adherenceScoreSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    checkInId: { type: Schema.Types.ObjectId, ref: "CheckIn", index: true },
    weekStartDate: { type: Date, required: true, index: true },
    // null: the client had no plan to follow
    workoutAdherence: { type: Number, min: 0, max: 100, default: null },
    nutritionAdherence: { type: Number, min: 0, max: 100, default: null },
    adherenceScore: { type: Number, default: null },
    feedback: String
}, { timestamps: true });

applyGlobalTransform(adherenceScoreSchema);

export const AdherenceScore = mongoose.model("AdherenceScore", adherenceScoreSchema);