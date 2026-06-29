import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const planWorkoutChangeSchema = new Schema({
    exercise: { type: String, required: true },
    changeType: { type: String, required: true },
    currentValue: { type: Schema.Types.Mixed },
    suggestedValue: { type: Schema.Types.Mixed },
    reason: { type: String, required: true }
}, { _id: false });

const planNutritionChangeSchema = new Schema({
    field: { type: String, required: true },
    currentValue: { type: Schema.Types.Mixed },
    suggestedValue: { type: Schema.Types.Mixed },
    reason: { type: String, required: true }
}, { _id: false });

const planAdjustmentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    analysisId: { type: Schema.Types.ObjectId, ref: "AIAnalysis", required: true },
    currentPlanId: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
    planVersion: { type: Number, required: true },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
        index: true
    },
    summary: { type: String, required: true },
    workoutChanges: [planWorkoutChangeSchema],
    nutritionChanges: [planNutritionChangeSchema],
    coachNotes: String,
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date
}, { timestamps: true });

applyGlobalTransform(planAdjustmentSchema);
planAdjustmentSchema.plugin(mongoosePaginate);

export const PlanAdjustment = mongoose.model("PlanAdjustment", planAdjustmentSchema);
