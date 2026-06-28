import mongoose, { Schema } from "mongoose";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const adherenceScoreSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    checkInId: { type: Schema.Types.ObjectId, ref: "CheckIn", index: true },
    weekStartDate: { type: Date, required: true, index: true },
    workoutAdherence: { type: Number, min: 0, max: 100, default: 0 },
    nutritionAdherence: { type: Number, min: 0, max: 100, default: 0 },
    adherenceScore: { type: Number, required: true, default: 0 },
    feedback: String
}, { timestamps: true });

applyGlobalTransform(adherenceScoreSchema);

export const AdherenceScore = mongoose.model("AdherenceScore", adherenceScoreSchema);