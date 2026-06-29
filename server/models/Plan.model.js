import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const planSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workoutPlanId: { type: Schema.Types.ObjectId, ref: "WorkoutPlan", required: true },
    nutritionPlanId: { type: Schema.Types.ObjectId, ref: "NutritionPlan", required: true },
    title: { type: String, required: true, trim: true },
    goal: { type: String, required: true, trim: true },
    plannedSessions: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
        type: String,
        enum: ["active", "completed", "cancelled"],
        default: "active",
        index: true
    },
    isActive: { type: Boolean, default: true },
    currentVersion: { type: Number, default: 1 }
}, { timestamps: true });

// Enforce single active plan per customer using a unique partial index
planSchema.index(
    { customerId: 1 },
    { unique: true, partialFilterExpression: { isActive: true } }
);

planSchema.index({ coachId: 1, customerId: 1 });

applyGlobalTransform(planSchema);
planSchema.plugin(mongoosePaginate);

export const Plan = mongoose.model("Plan", planSchema);
