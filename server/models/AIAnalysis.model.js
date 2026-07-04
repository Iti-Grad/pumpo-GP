import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const recommendationSchema = new Schema({
    category: {
        type: String,
        enum: ["workout", "nutrition", "recovery", "hydration", "lifestyle", "progress"],
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    reason: {
        type: String,
        required: true,
        trim: true
    },
    action: {
        type: String,
        required: true,
        trim: true
    },
    priority: {
        type: String,
        enum: ["high", "medium", "low"],
        required: true
    }
}, { _id: false });

const aiAnalysisSchema = new Schema({
    checkInId: { type: Schema.Types.ObjectId, ref: "CheckIn", required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workoutAdherence: { type: Number, min: 0, max: 100, required: true },
    nutritionAdherence: { type: Number, min: 0, max: 100, required: true },
    adherenceScore: { type: Number, min: 0, max: 100, required: true },
    summary: { type: String, required: true },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
    workoutAdjustment: String,
    nutritionAdjustment: String,
    riskLevel: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "low"
    },
    generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Compound index for metric retrieval
aiAnalysisSchema.index({ userId: 1, generatedAt: -1 });

applyGlobalTransform(aiAnalysisSchema);
aiAnalysisSchema.plugin(mongoosePaginate);

export const AIAnalysis = mongoose.model("AIAnalysis", aiAnalysisSchema);
