import mongoose, { Schema } from "mongoose";

const adherenceScoreSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    weekStartDate: { type: Date, required: true },
    workoutAdherence: { type: Number, min: 0, max: 100 },
    nutritionAdherence: { type: Number, min: 0, max: 100 },
    aiFeedback: String
}, { timestamps: true });

export const AdherenceScore = mongoose.model("AdherenceScore", adherenceScoreSchema);