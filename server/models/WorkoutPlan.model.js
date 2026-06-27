import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import { applyGlobalTransform } from "../utils/SchemaHelper.js";

const planExerciseSchema = new Schema({
    exerciseName: { type: String, required: true },
    sets: { type: Number, required: true },
    reps: { type: String, required: true },
    targetWeight: Number,
    notes: String
});

const workoutPlanSchema = new Schema({
    coachId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: String,
    exercises: [planExerciseSchema],
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true, index: true },
    status: {
        type: String,
        enum: ["active", "completed", "cancelled"],
        default: "active",
        index: true
    }
}, { timestamps: true });

// Compound index for retrieval of customer active plans
workoutPlanSchema.index({ customerId: 1, status: 1 });
// Compound index for coach roster lookups
workoutPlanSchema.index({ coachId: 1, customerId: 1 });

applyGlobalTransform(workoutPlanSchema);
workoutPlanSchema.plugin(mongoosePaginate);

export const WorkoutPlan = mongoose.model("WorkoutPlan", workoutPlanSchema);
